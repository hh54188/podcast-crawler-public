const {sleep, convertTimeStrToMySQLTimestamp} = require('../../common/util');
const {getProgramInfo} = require('../program-info');
const {saveProgramFromXyz, queryProgramsByXyz, saveSubscriptionsFromXyz} = require('../../common/mysql-client');

async function fetchProgram(pid) {
    await sleep();
    const programInfo = await getProgramInfo(pid);
    const program2Save = {
        title: programInfo.title,
        shortDescription: programInfo.brief ?? programInfo.description,
        description: programInfo.description,
        thumbnailUrl: programInfo.image.thumbnailUrl,
        totalEpisodesCount: programInfo.episodeCount,
        lastEpisodePublishedAt: convertTimeStrToMySQLTimestamp(programInfo.latestEpisodePubDate),
        xyzId: programInfo.pid,
    }
    await saveProgramFromXyz(program2Save);

    const [rows] = await queryProgramsByXyz(pid)
    const program = rows[0];
    const subscriptionsInfo2Save = {
        programId: program.id,
        xyzCount: programInfo.subscriptionCount,
    }
    await saveSubscriptionsFromXyz(subscriptionsInfo2Save)
}
module.exports = {
    fetchProgram
}