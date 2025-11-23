const {receiveFromQueue} = require('../common/queue-service')

async function messageHandler(messageReceived) {
  console.log(messageReceived.body);
}

async function main() {
  await receiveFromQueue(messageHandler)
}

main()