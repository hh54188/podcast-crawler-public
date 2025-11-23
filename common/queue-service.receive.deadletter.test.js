const { receiveFromDeadLetterQueue, sendToQueue } = require('./queue-service');

async function main() {
    await receiveFromDeadLetterQueue(async function messageHandler(messageReceived) {
        console.log(messageReceived.body);
        await sendToQueue({
            body: messageReceived.body
        });
    });
}

main().catch((err) => {
    console.log("Error occurred: ", err);
})