const { ServiceBusClient, ServiceBusAdministrationClient } = require("@azure/service-bus");
const connectionString = "Endpoint=sb://xxx.servicebus.windows.net/;SharedAccessKeyName=RootManageSharedAccessKey;SharedAccessKey=xxx"
const path = require('path')
require('dotenv').config({
    path: path.resolve(__dirname, `../.env.${process.env.NODE_ENV}`)
});
const queueName = process.env.sqlQueueName;

async function sendToQueue(message) {
  const sbClient = new ServiceBusClient(connectionString);
  const sender = sbClient.createSender(queueName);

  try {
    await sender.sendMessages(message);
    await sender.close();
  } catch (err) {
    console.log(new Date, "Send message error: ", err);
  } finally {
    await sbClient.close();
  }
}

async function receiveFromQueue(messageHandler) {
  console.log("Listening to the queue: ", queueName);

  const sbClient = new ServiceBusClient(connectionString);
  const receiver = sbClient.createReceiver(queueName);

  const errorHandler = async (error) => {
    console.log('Receive message error', error);
  };

  receiver.subscribe({
    processMessage: messageHandler,
    processError: errorHandler
  });
}

module.exports = {
  sendToQueue,
  receiveFromQueue,
}