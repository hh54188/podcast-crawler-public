const { getProgramUpdatedRecently, queryEpisodesPubedIn24Hours, batchUpdateEpisodePlatformStats } = require('../common/mysql-client');
const { fetchLatestEpisodesInfoByProgram, getSavedDataFromRemote } = require('../xyz/latest-episodes-info');
const {sendToQueue} = require('../common/sql-queue-service')
const {sleep} = require('../common/util')
const _ = require('lodash');

async function updateLatestEpisodes() {
    const programs = _.shuffle(await getProgramUpdatedRecently());
    for (let i = 0; i < programs.length; i++) {
        const program = programs[i];
        try {
            await fetchLatestEpisodesInfoByProgram(program.xyzId, program.id);
        } catch (e) {
            if (!e.toString().includes('Program Not Found Error')) {
                console.log(new Date, 'Fetch latest episodes error', e);
            }
        }
    }
}

async function updateEpisodesPubedIn24Hours() {
    const episodes = await queryEpisodesPubedIn24Hours();
    const data2SaveArr = [];
    for (let i = 0; i < episodes.length; i++) {
        const episode = episodes[i];
        try {
            const data2Save = await getSavedDataFromRemote(episode.xyzId);
            await sleep();
            data2SaveArr.push({
                ...data2Save,
                episodeId: episode.id
            })
        } catch (e) {
            console.log(new Date, 'update 24 hours episode error', e);
        }
    }
    const insertSQL = await batchUpdateEpisodePlatformStats(data2SaveArr)
    if (insertSQL) {
        sendToQueue({
            body: insertSQL
        });
    }
}

module.exports = {
    updateLatestEpisodes,
    updateEpisodesPubedIn24Hours
}
