const { commonHeaders } = require("./common.js");
const { refreshTokens } = require('./refresh-token.js');
const {fetch} = require('../common/my-fetch.js');

async function checkRecentPlayedPodcasts(uid) {
    const {accessToken} = await refreshTokens();
    const response = await fetch('https://api.xiaoyuzhoufm.com/v1/episode-played/list', {
        method: "POST",
        headers: {
            ...commonHeaders,
            "x-jike-access-token": accessToken,
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            uid,
        })
    })
    const data = await response.json();
    return data;
}

async function fetchRecentPlayedPodcasts(uid) {
    const {accessToken} = await refreshTokens();
    const response = await fetch('https://api.xiaoyuzhoufm.com/v1/pick/list-recent', {
        method: "POST",
        headers: {
            ...commonHeaders,
            "x-jike-access-token": accessToken,
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            uid,
        })
    })
    const data = await response.json();
    return data;
}

module.exports = {
    fetchRecentPlayedPodcasts,
    checkRecentPlayedPodcasts
}
