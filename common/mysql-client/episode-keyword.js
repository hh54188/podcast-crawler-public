const {RANKING_TYPE} = require('../ranking-type');

module.exports = function (pool) {
    return {
        async computeEpisodeByKeyword(keyword) {
            if (!keyword) {
                return;
            }
            await pool.query(`
                delete from episode_ranking
                where type = ? and keyword = ?;
            `.replace(/\n/g, ''), [RANKING_TYPE.EPISODE_BY_KEYWORD, keyword]);

            await pool.query(`
                insert episode_ranking (episodeId, count, crawledAt, platform, type, keyword)
                select
                    ep.id,
                    -1,
                    ep.crawledAt,
                    'xyz',
                    ?,
                    ?
                from episode ep
                join program pro on ep.programId = pro.id
                where ep.title like ?
                order by pubDate desc
                limit 100;
            `.replace(/\n/g, ''), [RANKING_TYPE.EPISODE_BY_KEYWORD, keyword, `%${keyword}%`]);
        },
        async checkKeywordExists(keyword) {
            const [rows] = await pool.query(`
                select count(*) as count
                from keyword
                where keyword = ?
            `.replace(/\n/g, ''), [keyword]);

            return rows[0].count > 0;
        },
        async queryEpisodeByKeyword(keyword) {
            if (!keyword) {
                return [];
            }

            const [rows] = await pool.query(`
                select 
                    episode.xyzId as episodeId,
                    episode.title as episodeTitle,
                    episode.pubDate as episodePubDate,
                    episode.summary as episodeSummary,
                    episode.payType as episodePayType,
                    program.title as programTitle,
                    program.xyzId as programId,
                    program.thumbnailBase64Value as programThumbnail,
                    episode.pubDate > (NOW() - INTERVAL 24 HOUR) as isNew
                from episode_ranking
                join episode on episode.id = episode_ranking.episodeId
                join program on episode.programId = program.id
                where type = ? and keyword = ?
                order by episode.pubDate desc
            `.replace(/\n/g, ''), [RANKING_TYPE.EPISODE_BY_KEYWORD, keyword]);

            return rows;
        },
    }
}