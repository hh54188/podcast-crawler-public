const cron = require('node-cron');
const { extractInfoFromDiscoveryList } = require('./fetch-discovery-list');
const { batchUpdateProgramInfo } = require('./update-program-info')
const { updateLatestEpisodes, updateEpisodesPubedIn24Hours} = require('./update-latest-episodes');
const { receiveFromDeadLetterQueue, sendToQueue } = require('../common/queue-service');
const { listenToQueue } = require('./listen-to-queue');
const { listenToSqlQueue } = require('./listen-to-sql-queue');
const { scanProgramNeedToUpdateThumbnail } = require('./convert-thumbnail-to-base64')
const { updateKeywordsRelatedEpisodes } = require('./update-keywords-related-episodes')
const { runServer } = require('../web-server')
const {
    topEpisdeByPlayCountPubedLast24Hours,
    topEpisdeByPlayCountPubedLast7Days,
    topPaidEpisdeByPlayCountPubedLast7Days,
    updateCounter,
    topProgramBySubCountSoFar,
    topProgramByGainMostSubscribersLast3Days
} = require('../common/mysql-client')

// Every day at 1am
cron.schedule('0 1 * * *', async () => {
    await extractInfoFromDiscoveryList();
});

// Every day at 9pm
cron.schedule('0 13 * * *', async () => {
    try {
        await extractInfoFromDiscoveryList();
    } catch (error) {
        console.log(new Date, '------ EXTRACT INFO FROM DISCOVERY LIST CRON JOB ERROR -----')
        console.log(error)
    }
});

// Every 1 hours
cron.schedule('0 */1 * * *', async () => {
    await receiveFromDeadLetterQueue(async function messageHandler(messageReceived) {
        await sendToQueue({
            body: messageReceived.body
        });
    });
});

// Every 24 hours
cron.schedule('0 */48 * * *', async () => {
    await updateEpisodesPubedIn24Hours();
});


// Everyday 48 hours
cron.schedule('0 */72 * * *', async () => {
    await updateLatestEpisodes();
})


// Every day
cron.schedule('0 0 * * *', async () => {
    await scanProgramNeedToUpdateThumbnail();
    await batchUpdateProgramInfo();
});


// Every 2 hours
cron.schedule('0 */2 * * *', async () => {
    try {
        await topEpisdeByPlayCountPubedLast24Hours();
        await topEpisdeByPlayCountPubedLast7Days();
        await topPaidEpisdeByPlayCountPubedLast7Days();
        await topProgramBySubCountSoFar();
        await topProgramByGainMostSubscribersLast3Days();
    } catch (error) {
        console.log(new Date, '------ CRON JOB ERROR -----')
        console.log(error)
    }
})

// Every 30 minutes
cron.schedule('*/30 * * * *', async () => {
    try {
        await updateKeywordsRelatedEpisodes();
    } catch (error) {
        console.log(new Date, '------ UPDATE EPISODES CRON JOB ERROR -----')
        console.log(error)
    }
})

// Every 10 minutes
cron.schedule('*/10 * * * *', async () => {
    await updateCounter();
})

async function main() {
    await runServer();
    await listenToQueue();
    await listenToSqlQueue();
}

main();

