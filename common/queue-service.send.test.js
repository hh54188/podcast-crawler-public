const {sendToQueue} = require('./queue-service');

async function main() {
    const message = {
        body: {
            command: 'FETCH_PROGRAM',
            payload: {
                pid: 123
            }
        }
    }
    await sendToQueue(message);
}

main().catch((err) => {
    console.log("Error occurred: ", err);
})