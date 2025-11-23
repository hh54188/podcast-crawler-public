const express = require('express');
const router = express.Router();
const { RANKING_TYPE } = require('../../../common/ranking-type')
const {fetch} = require('../../../common/my-fetch')

const {
    queryEpisodeRanking,
    episodesPubedJustNow,
    queryProgramRanking,
    queryEpisodeByKeyword,
    getAllKeywords,
} = require('../../../common/mysql-client');

router.get('/query', async (req, res, next) => {
    try {
        const keyword = req.query.q;
        const response = await fetch(`http://147.182.198.128:8000/query?q=${keyword}`);
        // const response = await fetch(`http://127.0.0.1:8000/query?q=${keyword}`);
        const result = await response.json();
        res.send(result);
    } catch (e) {
        return next(e);
    }
});

router.get('/topic', async (req, res, next) => {
    try {
        const keywordRows = await getAllKeywords();
        const top4Keywords = keywordRows.filter(row => row.type == 1).slice(0, 4).map(row => row.keyword);

        const keywordEpisodes = [];
        for (let i = 0; i < top4Keywords.length; i++) {
            const keyword = top4Keywords[i];
            const episodes = await queryEpisodeByKeyword(keyword);
            keywordEpisodes.push({
                keyword,
                episodes
            });
        }
        res.send({
            keywordEpisodes,
            keywords: keywordRows
        });
    } catch (e) {
        return next(e);
    }
})

router.get('/episode', async (req, res, next) => {
    try {

        const episodeRankingInLast24Hours = await queryEpisodeRanking(RANKING_TYPE.EPISODE_PUBED_IN_LAST_24_HOURS_BY_PLAY_COUNT);
        const episodeRankingInLast7Days = await queryEpisodeRanking(RANKING_TYPE.EPISODE_PUBED_IN_LAST_7_DAYS_BY_PLAY_COUNT);
        const episodeJustUpdated = await episodesPubedJustNow();
        const paidEpisodeRankingInLast7Dasy = await queryEpisodeRanking(RANKING_TYPE.PAID_EPISODE_PUBED_IN_LAST_7_DAYS_BY_PLAY_COUNT);

        res.send([
            {
                title: '最近24小时热门单集',
                data: episodeRankingInLast24Hours,
            },
            {
                title: '最近7天热门单集',
                data: episodeRankingInLast7Days,
            },
            {
                title: '最新发布单集',
                data: episodeJustUpdated,
            },
            {
                title: '最近7天热门付费单集',
                data: paidEpisodeRankingInLast7Dasy,
            },
        ])
    } catch (e) {
        return next(e);
    }
})

router.get('/program', async (req, res, next) => {
    const result = [];
    try {

        const programRankingWithTopSubscribers = await queryProgramRanking(RANKING_TYPE.PROGRAM_HAVE_MOST_SUBSCRIBERS);
        const programRankingWithIncreasedSubscribers = await queryProgramRanking(RANKING_TYPE.PROGRAM_GAIN_MOST_SUBSCRIBERS_IN_LAST_3_DAYS);

        if (programRankingWithTopSubscribers && programRankingWithTopSubscribers.length > 0) {
            result.push({
                title: '订阅最多节目',
                data: programRankingWithTopSubscribers,
            });
        }

        if (programRankingWithIncreasedSubscribers && programRankingWithIncreasedSubscribers.length > 0) {
            result.push({
                title: '最近3天新增订阅最多节目',
                data: programRankingWithIncreasedSubscribers,
            });
        }

        res.send(result)

    } catch (e) {
        return next(e);
    }
});

module.exports = router;
