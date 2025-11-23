const { getAllPrograms, updateProgramInfo } = require('../common/mysql-client');
const { getProgramInfo } = require('../xyz/program-info');
const { sleep, convertTimeStrToMySQLTimestamp } = require('../common/util');

async function batchUpdateProgramInfo() {
    const programs = await getAllPrograms();
    for (let i = 0; i < programs.length; i++) {
        const program = programs[i];
        await sleep();
        try {
            const programInfo = await getProgramInfo(program.xyzId);
            const program2update = {
                id: program.id,
                shortDescription: programInfo.brief 
                                    ? programInfo.brief
                                    : programInfo.description || ' ',
                description: programInfo.description || ' ',
                totalEpisodesCount: programInfo.episodeCount,
                lastEpisodePublishedAt: programInfo.latestEpisodePubDate
                    ? convertTimeStrToMySQLTimestamp(programInfo.latestEpisodePubDate)
                    : null,
            };
            await updateProgramInfo(program2update);
        } catch (e) {
            console.log(new Date, 'Update program info error', e);
        }
    }
}

module.exports = {
    batchUpdateProgramInfo,
}
