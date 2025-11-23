const {commonHeaders} = require('./common.js')
const {refreshTokens} = require('./refresh-token.js')
const {fetch} = require('../common/my-fetch.js');

async function getUserOwnPodcast(uid) {
    const {accessToken} = await refreshTokens();
    const response = await fetch("https://api.xiaoyuzhoufm.com/v1/podcaster/owned-podcasts", {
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
    const { data } = await response.json();
    return data;
}

module.exports = {
    getUserOwnPodcast,
}