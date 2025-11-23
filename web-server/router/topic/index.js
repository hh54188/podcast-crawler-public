const express = require('express');
const router = express.Router();

const {
    queryEpisodeByKeyword,
    checkKeywordExists,
} = require('../../../common/mysql-client');

router.get('/:keyword', async (req, res, next) => {
    try {
        if (!req.params.keyword) {
            res.sendStatus(400);
            return;
        }

        if (!await checkKeywordExists(req.params.keyword)) {
            res.sendStatus(400);
            return;
        }

        const episodes = await queryEpisodeByKeyword(req.params.keyword);
        res.send({
            data: episodes
        })
    } catch (e) {
        return next(e);
    }
});

module.exports = router;