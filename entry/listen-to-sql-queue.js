const { receiveFromQueue } = require('../common/sql-queue-service')
const {execQuery} = require('../common/mysql-client')

async function messageHandler(messageReceived) {
  const sqlText = messageReceived.body;
  await execQuery(sqlText);
}

async function listenToSqlQueue() {
  await receiveFromQueue(messageHandler)
}

module.exports = {
  listenToSqlQueue,
}
