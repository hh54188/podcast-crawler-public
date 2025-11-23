const cron = require('node-cron');

cron.schedule('*/1 * * * *', async () => {
    console.log('Running a task every five minutes 001');
    try {
        throw new Error('Test error');
    } catch (error) {
        console.error(error);
    }
});