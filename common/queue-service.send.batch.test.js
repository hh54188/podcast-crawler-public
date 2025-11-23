const {sendToQueueInBatch} = require('./queue-service');

async function main() {
    const messages = [
        { body: Math.random() },
        { body: Math.random() },
        { body: Math.random() },
        { body: Math.random() },
        { body: Math.random() },
        { body: Math.random() },
        { body: Math.random() },
        { body: Math.random() },
        { body: Math.random() },
    ] 
    await sendToQueueInBatch(messages);
}

main().catch((err) => {
    console.log("Error occurred: ", err);
})