const express = require('express');
const router = express.Router();

const {
    getGenderDistributionByProgramId,
    getLocationDistributionByProgramId,
    getRecentPubedEpisodes,
    getLast7DaysSubCountByProgramId,
    checkProgramExists,
    getBasicInfo
} = require('../../../common/mysql-client');

router.get('/program/:programId', async (req, res, next) => {
    try {

        if (!req.params.programId) {
            res.sendStatus(400);
            return;
        }

        const programId = req.params.programId
        if (!await checkProgramExists(programId)) {
            res.sendStatus(400);
            return;
        }

        const basicInfo = await getBasicInfo(programId);
        const last7DaysSubCount = await getLast7DaysSubCountByProgramId(programId);
        const genderDistribution = await getGenderDistributionByProgramId(programId);
        const locationDistribution = await getLocationDistributionByProgramId(programId);
        const recentPubedEpisodes = await getRecentPubedEpisodes(programId);

        res.send({
            basicInfo,
            last7DaysSubCount,
            genderDistribution,
            locationDistribution,
            recentPubedEpisodes
        });
    } catch (e) {
        return next(e);
    }

});

module.exports = router;