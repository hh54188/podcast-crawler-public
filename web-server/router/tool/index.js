const express = require('express');
const router = express.Router();

const { extractInfoFromDiscoveryList } = require('../../../entry/fetch-discovery-list');

router.post('/trigger', async (req, res, next) => {
    try {
        await extractInfoFromDiscoveryList();
        res.send({ status: 'success' });
    } catch (e) {
        console.log('-------- ERROR: /api/v1/tool/trigger --------')
        console.log(e);
        return next(e);
    }
})

module.exports = router;