const {receiveFromQueue} = require('./queue-service');

async function main() {
    await receiveFromQueue();
}

main().catch((err) => {
    console.log("Error occurred: ", err);
})