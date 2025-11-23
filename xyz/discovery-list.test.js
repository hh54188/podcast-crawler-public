const {refreshTokens} = require("./refresh-token.js");
const {fetchDiscoveryList} = require("./discovery-list.js");
const _ = require('lodash');

async function testDiscoveryList() {
  const {accessToken, refreshToken} = await refreshTokens();
  const discoveryList = await fetchDiscoveryList(accessToken);

  const editorPick = discoveryList.find((item) => item.type === "EDITOR_PICK");
  const topList = discoveryList.find((item) => item.type === "TOP_LIST");

  const editorPickCollection = editorPick.data.picks.map((content) => {
    const { episode: { eid, pid } } = content
    return {eid, pid};
  });

  const topListCollection =  _.flatten(topList.data.map((subTopList) => {
    return subTopList.items.map((subListItem) => {
      const {item: {eid, pid}} = subListItem
      return {eid, pid}
    })
  }))

  const officalPickCollection = [...editorPickCollection, ...topListCollection]
  console.log(officalPickCollection)
}

testDiscoveryList();







