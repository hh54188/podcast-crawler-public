const moment = require('moment');

function removeDuplicatedRecordsByDate(data) {
    const filteredResult = [];
    const dateSet = new Set();
    for (let i = 0; i < data.length; i++) {
        const { date } = data[i];
        if (!dateSet.has(date)) {
            dateSet.add(date);
            filteredResult.push(data[i]);
        }
    }
    return filteredResult;
}

module.exports = function (pool) {
    return {
        async updateProgramInfo(program2Update) {
            const {
                id,
                shortDescription,
                description,
                totalEpisodesCount,
                lastEpisodePublishedAt
            } = program2Update;
            await pool.query(`
                update program set 
                    shortDescription = ?, 
                    description = ?, 
                    totalEpisodesCount = ?, 
                    lastEpisodePublishedAt = ? 
                where id = ?`.replace(/\n/g, ''),
                [
                    shortDescription,
                    description,
                    totalEpisodesCount,
                    lastEpisodePublishedAt,
                    id
                ]
            );
        },
        async getAllPrograms() {
            const [rows] = await pool.query(`select * from program`.replace(/\n/g, ''));
            return rows;
        },
        async getBasicInfo(programId) {
            const [rows] = await pool.query(`
                select 
                    p.title,
                    p.description,
                    p.xyzId as id,
                    p.thumbnailBase64Value as thumbnail
                from program p
                where p.id = ?
            `.replace(/\n/g, ''), [programId]);
            return rows[0];
        },
        async checkProgramExists(programId) {
            const [rows] = await pool.query(`select * from program where id = ?`.replace(/\n/g, ''), [programId]);
            return rows.length > 0;
        },
        async getRecentPubedEpisodes(programId) {
            const [recentEpisodeRows] = await pool.query(`
                select * from episode
                where programId = ?
                order by pubDate desc
                limit 5;
            `.replace(/\n/g, ''), [programId]);

            const result = [];

            for (let i = 0; i < recentEpisodeRows.length; i++) {
                const episode = recentEpisodeRows[i];
                const episodeId = episode.id;

                const [episodeDataRows] = await pool.query(`
                    select 
                        ep.title, 
                        ep.pubDate, 
                        ep.xyzId as episodeId,
                        stats.crawledAt as date,
                        stats.playCount, 
                        stats.commentCount, 
                        stats.clapCount,
                        stats.favoriteCount 
                    from episode_platform_stats stats
                    join episode ep on stats.episodeId = ep.id
                    where ep.id = ?
                    order by stats.crawledAt
                `.replace(/\n/g, ''), [episodeId]);

                const data = episodeDataRows.map(row => {
                    return {
                        date: (new moment(row.date)).format('YYYY-MM-DD'),
                        '播放量': row.playCount,
                        '评论数': row.commentCount,
                        '点赞数': row.clapCount,
                        '收藏数': row.favoriteCount
                    }
                })

                if (episodeDataRows.length > 0) {
                    result.push({
                        title: episodeDataRows[0].title,
                        pubDate: episodeDataRows[0].pubDate,
                        data: removeDuplicatedRecordsByDate(data)
                    });
                }
            }

            return result;
        },
        async getLast7DaysSubCountByProgramId(programId) {
            const [rows] = await pool.query(`
                SELECT crawledAt as date, xyzCount as count 
                FROM program_subscription_count
                where programId = ?
                order by crawledAt desc
                limit 30;
            `.replace(/\n/g, ''), [programId]);

            return rows.reverse().map(({ date, count }) => {
                return {
                    date: (new moment(date)).format('YYYY-MM-DD'),
                    '订阅人数': count
                }
            });
        },
        async getGenderDistributionByProgramId(programId) {
            const [rows] = await pool.query(`
                select gender, count(*) as count from user_subscription sub
                join user on sub.userId = user.id
                where programId = ?
                group by gender
                order by count(*) desc
            `.replace(/\n/g, ''), [programId]);

            const total = rows.reduce((acc, { count }) => {
                return acc + count;
            }, 0);

            const femaleRows = rows.find(row => row.gender === 'FEMALE');
            const maleRows = rows.find(row => row.gender === 'MALE');
            const thirdRows = rows.find(row => row.gender === 'THIRD');
            const unknownRows = rows.find(row => !row.gender);

            return [
                {
                    gender: '女',
                    percentage: femaleRows ? femaleRows.count / total : 0
                },
                {
                    gender: '男',
                    percentage: maleRows ? maleRows.count / total : 0
                },
                {
                    gender: '其他',
                    percentage: thirdRows ? thirdRows.count / total : 0
                },
                {
                    gender: '未知',
                    percentage: unknownRows ? unknownRows.count / total : 0
                }
            ]
        },
        async getLocationDistributionByProgramId(programId) {
            const [rows] = await pool.query(`
                select location, count(*) as count from user_subscription sub
                join user on sub.userId = user.id
                where programId = ?
                group by location
                order by count(*) desc
            `.replace(/\n/g, ''), [programId]);

            const total = rows.reduce((acc, { count }) => {
                return acc + count;
            }, 0);

            if (rows.length > 10) {
                const top10 = rows.slice(0, 10);
                const others = rows.slice(10);

                return top10.map(({ count, location }) => {
                    return {
                        location,
                        percentage: count / total
                    }
                }).concat({
                    location: '其他',
                    percentage: others.reduce((acc, { count }) => {
                        return acc + count;
                    }, 0) / total
                });
            }

            return rows.map(({ count, location }) => {
                return {
                    location,
                    percentage: count / total
                }
            });
        }
    }
}