const express = require('express');
const router = express.Router();

const { getCounter } = require('../../../common/mysql-client');

router.get('/counter', async (req, res, next) => {
    try {
        const counter = await getCounter();
        res.send(counter);
    } catch (e) {
        return next(e);
    }
})


module.exports = router;