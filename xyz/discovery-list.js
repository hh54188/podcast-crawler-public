const {commonHeaders} = require("./common.js");
const {fetch} = require('../common/my-fetch.js');

async function fetchDiscoveryList(accessToken) {
  const response = await fetch("https://api.xiaoyuzhoufm.com/v1/discovery-feed/list", {
    method: "POST",
    headers: {
      ...commonHeaders,
      "x-jike-access-token": accessToken,
    },
  })
  const { data, loadMoreKey } = await response.json();
  return data;
}

module.exports = {
    fetchDiscoveryList,
}