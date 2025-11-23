const { ServiceBusClient, ServiceBusAdministrationClient } = require("@azure/service-bus");
const connectionString = "Endpoint=sb://xxx.servicebus.windows.net/;SharedAccessKeyName=RootManageSharedAccessKey;SharedAccessKey=xxx"
const path = require('path')
require('dotenv').config({
    path: path.resolve(__dirname, `../.env.${process.env.NODE_ENV}`)
});
const queueName = process.env.queueName;

async function getProperties() {
  const sbClient = new ServiceBusAdministrationClient(connectionString);
  const queueProperties = await sbClient.getQueueRuntimeProperties(queueName);
  return queueProperties;
}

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

async function sendToQueueInBatch(messages) {
  const sbClient = new ServiceBusClient(connectionString);
  const sender = sbClient.createSender(queueName);

  try {
    let batch = await sender.createMessageBatch();
    for (let i = 0; i < messages.length; i++) {
      if (!batch.tryAddMessage(messages[i])) {
        await sender.sendMessages(batch);
        batch = await sender.createMessageBatch();
        if (!batch.tryAddMessage(messages[i])) {
          throw new Error("Message too big to fit in a batch");
        }
      }
    }

    await sender.sendMessages(batch);
    await sender.close();
  } catch (err) {
    console.log(new Date, "Batch send messages error", err);
  } finally {
    await sbClient.close();
  }
}

async function receiveFromDeadLetterQueue(messageHandler) {
  const sbClient = new ServiceBusClient(connectionString);
  const deadLetterReceiverForQueue = sbClient.createReceiver(queueName, {
    subQueueType: "deadLetter"
  });

  deadLetterReceiverForQueue.subscribe({
    processMessage: messageHandler,
    processError: async (err) => {
      console.log("Receive dead letter message error", err);
    }
  });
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
  sendToQueueInBatch,
  receiveFromQueue,
  receiveFromDeadLetterQueue,
  getProperties
}