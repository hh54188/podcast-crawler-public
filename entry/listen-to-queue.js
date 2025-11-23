const { receiveFromQueue } = require('../common/queue-service')
const {COMMAND_TYPE} = require('../common/command-type')
const {fetchProgram} = require('../xyz/command-handler/fetch-program');
const {fetchUsersFromEpisodeComments} = require('../xyz/command-handler/fetch-users-from-episode-comments');
const {fetchUserRelatedPrograms} = require('../xyz/command-handler/fetch-user-related-programs');

async function messageHandler(messageReceived) {
  const {command, payload} = messageReceived.body;
  switch (command) {
    case COMMAND_TYPE.FETCH_PROGRAM:
      await fetchProgram(payload.pid);
      break;
    case COMMAND_TYPE.FETCH_USERS_FROM_EPISODE_COMMENTS:
      await fetchUsersFromEpisodeComments(payload.pid);
      break;
    case COMMAND_TYPE.FETCH_USER_RELATED_PROGRAMS:
      await fetchUserRelatedPrograms(payload);
      break;
    default:
      console.log(`Unknown command ${command}`)
      break;
  }
}

async function listenToQueue() {
  await receiveFromQueue(messageHandler)
}

module.exports = {
  listenToQueue,
}
