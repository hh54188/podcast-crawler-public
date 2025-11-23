const { fetchDiscoveryList } = require('../xyz/discovery-list');
const _ = require('lodash');
const { refreshTokens } = require('../xyz/refresh-token');
const {sendToQueue, sendToQueueInBatch} = require('../common/queue-service');
const {COMMAND_TYPE} = require('../common/command-type')

async function fetchProgramIdsFromDiscoveryList(accessToken) {
  const discoveryList = await fetchDiscoveryList(accessToken);

  const editorPick = discoveryList.find((item) => item.type === "EDITOR_PICK");
  const topList = discoveryList.find((item) => item.type === "TOP_LIST");

  const editorPickCollection = editorPick.data.picks.map((content) => {
    const { episode: { eid, pid } } = content
    return { eid, pid };
  });

  const topListCollection = _.flatten(topList.data.map((subTopList) => {
    return subTopList.items.map((subListItem) => {
      const { item: { eid, pid } } = subListItem
      return { eid, pid }
    })
  }))

  const officalPickCollection = [...editorPickCollection, ...topListCollection]
  const totalProgramIds = officalPickCollection.map((item) => item.pid)
  return totalProgramIds
}

async function extractInfoFromDiscoveryList() {
  const { accessToken } = await refreshTokens();
  const programIds = await fetchProgramIdsFromDiscoveryList(accessToken)

  await sendToQueueInBatch(programIds.map((pid) => ({ body: {
    command: COMMAND_TYPE.FETCH_USERS_FROM_EPISODE_COMMENTS,
    payload: {
      pid,
    }
  }})));

  await sendToQueueInBatch(programIds.map((pid) => ({ body: {
    command: COMMAND_TYPE.FETCH_PROGRAM,
    payload: {
      pid,
    }
  }})))
}

module.exports = {
  extractInfoFromDiscoveryList,
}
