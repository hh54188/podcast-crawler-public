const cron = require('node-cron');
const {sleep} = require('../common/util')

cron.schedule('*/1 * * * *', async () => {
    console.log('Running a task every five minutes 001');
    await sleep(10);
    console.log('Running a task every five minutes 001');
});

cron.schedule('*/1 * * * *', async () => {
    console.log('Running a task every five minutes 002');
});