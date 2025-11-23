const path = require('path');
const moment = require('moment');
const fs = require('fs');
const { RANKING_TYPE } = require('../ranking-type')
require('dotenv').config({
    path: path.resolve(__dirname, `../../.env.${process.env.NODE_ENV}`)
});

const mysql = require('mysql2/promise');
const { v4: uuidv4 } = require('uuid');

const episodeRankingFactory = require('./episode-ranking');
const episodeKeyworkFactory = require('./episode-keyword');
const programRankingFactory = require('./program-ranking');
const programFactory = require('./program');
const keywordFactory = require('./keyword');

let pool;
async function initConn() {
    const cfg = {
        host: process.env.MYSQL_HOST,
        port: process.env.MYSQL_PORT,
        user: process.env.MYSQL_USER,
        password: process.env.MYSQL_PWD,
        database: process.env.MYSQL_DB,
        waitForConnections: true,
        connectionLimit: 10,
        maxIdle: 10,
        idleTimeout: 60000,
        queueLimit: 0
    }

    if (process.env.NODE_ENV === 'prod') {
        cfg.ssl = {
            ca: fs.readFileSync(path.join(__dirname, '../../ca-certificate.crt'))
        }
    }

    pool = mysql.createPool(cfg);
}

initConn();

async function queryEpisodeByKeyword(keyword) {
    if (!keyword) {
        return [];
    }
    const [rows] = await pool.query(`
        select 
            ep.title as episodeTitle, 
            ep.xyzId as episodeId, 
            ep.pubDate,
            eps.playCount,
            pro.title as programTitle, 
            pro.xyzId as programId
        from episode ep
        join program pro on ep.programId = pro.id
        join episode_platform_stats eps on eps.episodeId = ep.id
        join
        (
            select episodeId, MAX(crawledAt) as maxCrawledAt 
            from episode_platform_stats group by episodeId
        ) as stats on stats.episodeId = ep.id and eps.crawledAt = stats.maxCrawledAt
        where ep.title like '%${keyword}%'
        order by eps.playCount desc
        limit 500            
    `);
    return rows
}


const episodeRankingMethods = episodeRankingFactory(pool);
const episodeRankingByKeywordMethods = episodeKeyworkFactory(pool);
const programRankingMethods = programRankingFactory(pool);
const programMethods = programFactory(pool);
const keywordMethods = keywordFactory(pool);

function purifyShowNotesValue(str) {
    if (!str) {
        return str;
    }
    const regex = /<img[^>]*>/g
    const result = str.replace(regex, '')
    return result
}

module.exports = {
    pool,
    async updateEpisodeSummary(episodeSummaries) {
        for (let i = 0; i < episodeSummaries.length; i++) {
            const { xyzId, summary } = episodeSummaries[i];
            await pool.query(`UPDATE episode SET 
                summary = ? 
                WHERE xyzId = ?;`.replace(/\n/g, ''), [summary, xyzId])
        }
    },
    async execQuery(sql) {
        await pool.query(sql);
    },
    async getCounter() {
        const [rows] = await pool.query(`SELECT * FROM counter`);
        return rows[0];
    },
    async updateCounter() {
        const [maxEpisodePubDateRows] = await pool.query(`select max(pubDate) as maxPubDate from episode;`);
        const [maxProgramStatsCrawedAt] = await pool.query(`select max(crawledAt) maxCrawledAt from program_subscription_count;`);
        const [maxEpisodeStatsCrawledAt] = await pool.query(`select max(crawledAt) maxCrawledAt from episode_platform_stats;`);

        await pool.query(`delete from counter;`);
        await pool.query(`
            insert into counter (latestEpisodePubDate, latestProgramCrawledAt, latestEpisodeCrawledAt) 
            values (?, ?, ?)
        `.replace(/\n/g, ''), [
            maxEpisodePubDateRows && maxEpisodePubDateRows.length
                ? maxEpisodePubDateRows[0]['maxPubDate']
                : null,
            maxProgramStatsCrawedAt && maxProgramStatsCrawedAt.length
                ? maxProgramStatsCrawedAt[0]['maxCrawledAt']
                : null,
            maxEpisodeStatsCrawledAt && maxEpisodeStatsCrawledAt.length
                ? maxEpisodeStatsCrawledAt[0]['maxCrawledAt']
                : null
        ]);
    },
    queryEpisodeByKeyword,
    async getAllEpisodes() {
        const [episodeRows] = await pool.query('SELECT * FROM episode');
        return episodeRows;
    },
    ...keywordMethods,
    ...episodeRankingByKeywordMethods,
    ...programMethods,
    ...programRankingMethods,
    ...episodeRankingMethods,
    async findProgramThumbnailBase64IsEmpty() {
        const [rows] = await pool.query(`SELECT * FROM program WHERE thumbnailBase64Value is null`)
        return rows;
    },
    async saveThumbnailBase64Value(value, id) {
        await pool.query(`UPDATE program SET 
            thumbnailBase64Value = ? 
            WHERE id = ?;`.replace(/\n/g, ''), [value, id])
    },
    async getProgramUpdatedRecently() {
        const [latestProgramRows] = await pool.query(`SELECT * FROM program WHERE lastEpisodePublishedAt > (NOW() - INTERVAL 6 MONTH)`);
        return latestProgramRows;
    },
    async batchUpdateEpisodePlatformStats(episodeInfoArr) {
        if (!episodeInfoArr.length) {
            return;
        }
        const insertRows = episodeInfoArr.map((episodeInfo) => {
            const {
                episodeId,
                playCount,
                clapCount,
                commentCount,
                favoriteCount
            } = episodeInfo;

            return [
                uuidv4(),
                episodeId,
                'xyz',
                playCount,
                clapCount,
                commentCount,
                favoriteCount
            ];
        });

        const insertValues = insertRows.map((row) => {
            const [id, episodeId, platform, playCount, clapCount, commentCount, favoriteCount] = row;
            return `('${id}', '${episodeId}', '${platform}', ${playCount}, ${clapCount}, ${commentCount}, ${favoriteCount})` 
        }).join(',');

        return `
            INSERT INTO episode_platform_stats (
                id, 
                episodeId,
                platform,
                playCount,
                clapCount,
                commentCount,
                favoriteCount
            ) 
            VALUES ${insertValues};
        `.replace(/\n/g, '')

        await pool.query(`
            INSERT INTO episode_platform_stats (
                id, 
                episodeId,
                platform,
                playCount,
                clapCount,
                commentCount,
                favoriteCount
            ) 
            VALUES ?;
        `.replace(/\n/g, ''), [insertRows]);
    },
    async saveEpisodeInfo(pid, platformCode, episodeInfo) {
        const {
            eid,
            title,
            description,
            showNotes,
            duration,
            pubDate,
            payType,
        } = episodeInfo;

        const [existingRows] = await pool.query(`SELECT * FROM episode WHERE xyzId = '${eid}'`)

        if (existingRows.length > 0) {
            return existingRows[0].id;
        }

        const [programRows] = await pool.query(`SELECT * FROM program WHERE xyzId = '${pid}'`)
        const programId = programRows[0].id;
        await pool.query(`
            INSERT INTO episode (
                id, 
                programId,
                xyzId,
                ximalayaId,
                title,
                description,
                showNotes,
                duration,
                pubDate,
                payType
            ) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
        `.replace(/\n/g, ''), [uuidv4(), programId, eid, '', title, description, purifyShowNotesValue(showNotes), duration, pubDate, payType]);
        const [episodeRows] = await pool.query(`SELECT * FROM episode WHERE xyzId = '${eid}'`)
        return episodeRows[0].id;
    },
    async queryUserByXyzUserId(userId) {
        const result = await pool.query(`SELECT * FROM user WHERE userId = '${userId}' AND platform = 'xyz'`);
        return result;
    },
    async deleteUserSubscriptionFromXyz(userId) {
        const result = await pool.query(`
            DELETE FROM user_subscription 
            WHERE userId = '${userId}' AND platform = 'xyz';
        `.replace(/\n/g, ''));
        return result;
    },
    async saveUserSubscriptionFromXyz(userId, subscriptions) {
        const valueStr = subscriptions.map((subscription) => {
            const {
                programId,
            } = subscription;
            return `(
                '${uuidv4()}', 
                '${userId}',
                '${programId}', 
                'xyz'
            )`;
        }).join(',');
        const result = await pool.query(`INSERT INTO user_subscription (
            id, 
            userId,
            programId,
            platform
        ) VALUES ${valueStr};`.replace(/\n/g, ''));
        return result;
    },
    async saveUserInfoFromXyz(userInfo) {
        const {
            name,
            userId,
            location,
            gender,
        } = userInfo;
        let result = null;
        const [existingRows] = await pool.query(`SELECT COUNT(*) FROM user WHERE userId = '${userId}' AND platform = 'xyz'`)
        if (existingRows[0]['COUNT(*)'] > 0) {
            result = await pool.query(`UPDATE user SET 
                name = ?, 
                location = ?, 
                gender = ? 
            WHERE userId = ? AND platform = 'xyz';`.replace(/\n/g, ''), [name, location, gender, userId])
            return result;
        }

        result = await pool.query(`
            INSERT INTO user (
                id, 
                name,
                userId,
                location,
                gender,
                platform
            ) 
            VALUES (?, ?, ?, ?, ?, ?);
        `.replace(/\n/g, ''), [uuidv4(), name, userId, location, gender, 'xyz']);
        return result;
    },
    async queryProgramsByXyz(xyzId) {
        return await pool.query(`SELECT * FROM program WHERE xyzId = '${xyzId}'`);
    },
    async queryEpisodesPubedIn24Hours() {
        const [rows] = await pool.query(`
            select *
            from episode 
            where pubDate > (NOW() - INTERVAL 24 HOUR)
            order by pubDate desc;
        `.replace(/\n/g, ''));
        return rows;
    },
    async saveSubscriptionsFromXyz(subscriptionsInfo) {
        const {
            programId,
            xyzCount
        } = subscriptionsInfo;
        let result = null;
        const [existingRows] = await pool.query(
            `SELECT COUNT(*) 
            FROM program_subscription_count 
            WHERE programId = '${programId}' AND crawledAt > (NOW() - INTERVAL 24 HOUR); `.replace(/\n/g, '')
        )
        if (existingRows[0]['COUNT(*)'] > 0) {
            result = await pool.query(
                `UPDATE program_subscription_count 
                SET xyzCount = ? 
                WHERE id = ?;`.replace(/\n/g, ''), [xyzCount, existingRows[0].id])
            return result;
        }
        const valueStr = `(
            '${uuidv4()}', 
            '${programId}', 
            ${xyzCount}
        )`;
        result = await pool.query(`
            INSERT INTO program_subscription_count (
                id, 
                programId,
                xyzCount
            ) 
            VALUES ${valueStr};
        `.replace(/\n/g, ''));
        return result;
    },
    async saveProgramFromXyz(program) {
        const {
            title,
            shortDescription,
            description,
            thumbnailUrl,
            totalEpisodesCount,
            lastEpisodePublishedAt,
            xyzId,
        } = program;
        let result = null;
        const [existingRows] = await pool.query(`SELECT * FROM program WHERE xyzId = '${xyzId}'`)
        if (existingRows.length > 0) {
            // I met a DEADLOCK issue here, so I commented out the following code to avoid the issue,
            // besides I don't think it's necessary to update the program info frequently.
            // Issue details:
            // sqlState: '40001',
            // sqlMessage: 'Deadlock found when trying to get lock; try restarting transaction'

            // await pool.query(`UPDATE program SET 
            //     title = ?, 
            //     shortDescription = ?, 
            //     description = ?, 
            //     totalEpisodesCount = ?, 
            //     lastEpisodePublishedAt = ? 
            // WHERE xyzId = '${xyzId}';`.replace(/\n/g, ''), [title, shortDescription, description || '', totalEpisodesCount, lastEpisodePublishedAt])
            return;
        }
        result = await pool.query(`
            INSERT INTO program (
                id, 
                title, 
                shortDescription, 
                thumbnailUrl, 
                description, 
                totalEpisodesCount, 
                lastEpisodePublishedAt, 
                xyzId
            ) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?);
        `.replace(/\n/g, ''), [uuidv4(), title, shortDescription, thumbnailUrl, description || '', totalEpisodesCount, lastEpisodePublishedAt, xyzId]);
        return result;
    }
};
