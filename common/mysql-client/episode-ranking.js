const {RANKING_TYPE} = require('../ranking-type');

module.exports = function (pool) {
    return {
        async queryEpisodeRanking(type) {
            const [rows] = await pool.query(`
                select 
                    ep.title as episodeTitle,
                    ep.summary as episodeSummary,
                    ep.payType as episodePayType,
                    ep.xyzId as episodeId,
                    ep.pubDate as episodePubDate,
                    ep.duration as episodeDuration,
                    er.count as playCount,
                    pro.title as programTitle,
                    pro.xyzId as programId,
                    pro.thumbnailBase64Value as programThumbnail,
                    er.createdAt
                from episode_ranking er
                join episode ep on ep.id = er.episodeId
                join program pro on ep.programId = pro.id
                WHERE type = ? order by count desc
                limit 100;
            `.replace(/\n/g, ''), [type]);
            return rows;
        },
        async episodesPubedJustNow() {
            const [rows] = await pool.query(`
            select
                ep.xyzId as episodeId, 
                ep.title as episodeTitle, 
                ep.summary as episodeSummary,
                ep.payType as episodePayType,
                ep.description as episodeDescription, 
                ep.pubDate, 
                pro.title as programTitle, 
                pro.xyzId as programId, 
                pro.thumbnailBase64Value as programThumbnail
            from episode ep
            join program pro on ep.programId = pro.id
            order by pubDate desc 
            limit 100;
        `.replace(/\n/g, ''));
            return rows;
        },
        async topEpisdeByPlayCountPubedLast7Days() {
            await pool.query(`
                insert episode_ranking (episodeId, count, crawledAt, platform, type) 
                select 
                    ep.id,
                    eps.playCount,
                    eps.crawledAt,
                    'xyz',
                    ?
                from episode_platform_stats eps
                join (
                    select episodeId, MAX(crawledAt) as maxCrawledAt 
                    from episode_platform_stats group by episodeId
                ) 
                as latest on latest.episodeId = eps.episodeId and latest.maxCrawledAt = eps.crawledAt
                join episode ep on eps.episodeId = ep.id
                where ep.pubDate > (NOW() - INTERVAL 7 DAY)
                order by eps.playCount desc
                limit 100;
            `.replace(/\n/g, ''), [RANKING_TYPE.EPISODE_PUBED_IN_LAST_7_DAYS_BY_PLAY_COUNT]);

            await pool.query(`
                delete from episode_ranking
                where createdAt NOT IN (
                    select createdAt from (
                        select createdAt from episode_ranking 
                        where type = ? order by createdAt desc limit 1
                    ) as t
                ) and type = ?;
            `.replace(/\n/g, ''), [
                RANKING_TYPE.EPISODE_PUBED_IN_LAST_7_DAYS_BY_PLAY_COUNT,
                RANKING_TYPE.EPISODE_PUBED_IN_LAST_7_DAYS_BY_PLAY_COUNT
            ]);
        },
        async topPaidEpisdeByPlayCountPubedLast7Days() {
            await pool.query(`
                insert episode_ranking (episodeId, count, crawledAt, platform, type) 
                select 
                    ep.id,
                    eps.playCount,
                    eps.crawledAt,
                    'xyz',
                    ?
                from episode_platform_stats eps
                join (
                    select episodeId, MAX(crawledAt) as maxCrawledAt 
                    from episode_platform_stats group by episodeId
                ) 
                as latest on latest.episodeId = eps.episodeId and latest.maxCrawledAt = eps.crawledAt
                join episode ep on eps.episodeId = ep.id
                where ep.pubDate > (NOW() - INTERVAL 7 DAY) and ep.payType <> 'FREE'
                order by eps.playCount desc
                limit 100;
            `.replace(/\n/g, ''), [RANKING_TYPE.PAID_EPISODE_PUBED_IN_LAST_7_DAYS_BY_PLAY_COUNT]);

            const [paidTopEpisodesCreatedDates] = await pool.query(`
                select distinct createdAt
                from episode_ranking
                where type = ?
            `.replace(/\n/g, ''), [
                RANKING_TYPE.PAID_EPISODE_PUBED_IN_LAST_7_DAYS_BY_PLAY_COUNT
            ]);

            if (!paidTopEpisodesCreatedDates || paidTopEpisodesCreatedDates.length < 2) {
                return;
            }

            await pool.query(`
                delete from episode_ranking
                where createdAt NOT IN (
                    select createdAt from (
                        select createdAt from episode_ranking 
                        where type = ? order by createdAt desc limit 1
                    ) as t
                ) and type = ?;
            `.replace(/\n/g, ''), [
                RANKING_TYPE.PAID_EPISODE_PUBED_IN_LAST_7_DAYS_BY_PLAY_COUNT,
                RANKING_TYPE.PAID_EPISODE_PUBED_IN_LAST_7_DAYS_BY_PLAY_COUNT
            ]);
        },
        async topEpisdeByPlayCountPubedLast24Hours() {
            await pool.query(`
                insert episode_ranking (episodeId, count, crawledAt, platform, type) 
                select 
                    ep.id,
                    eps.playCount,
                    eps.crawledAt,
                    'xyz',
                    ?
                from episode_platform_stats eps
                join (
                    select episodeId, MAX(crawledAt) as maxCrawledAt 
                    from episode_platform_stats group by episodeId
                ) 
                as latest on latest.episodeId = eps.episodeId and latest.maxCrawledAt = eps.crawledAt
                join episode ep on eps.episodeId = ep.id
                where ep.pubDate > (NOW() - INTERVAL 48 HOUR)
                order by eps.playCount desc
                limit 100;
            `.replace(/\n/g, ''), [RANKING_TYPE.EPISODE_PUBED_IN_LAST_24_HOURS_BY_PLAY_COUNT]);

            await pool.query(`
                delete from episode_ranking
                where createdAt NOT IN (
                    select createdAt from (
                        select createdAt from episode_ranking 
                        where type = ? order by createdAt desc limit 1
                    ) as t
                ) and type = ?;
            `.replace(/\n/g, ''), [
                RANKING_TYPE.EPISODE_PUBED_IN_LAST_24_HOURS_BY_PLAY_COUNT, 
                RANKING_TYPE.EPISODE_PUBED_IN_LAST_24_HOURS_BY_PLAY_COUNT
            ]);
        },
    }
}