const { commonHeaders } = require("./common.js");
const { refreshTokens } = require('./refresh-token.js');
const {fetch} = require('../common/my-fetch.js');

async function getEpisodeInfo(eid) {
    const { accessToken } = await refreshTokens();
    const response = await fetch(`https://api.xiaoyuzhoufm.com/v1/episode/get?eid=${eid}`, {
        headers: {
            ...commonHeaders,
            "x-jike-access-token": accessToken,
            'Content-Type': 'application/json'
        },
    })
    const { data } = await response.json();
    return data;
}

async function getFirstPageEpisodes(pid) {
    const { accessToken } = await refreshTokens();
    const response = await fetch(`https://api.xiaoyuzhoufm.com/v1/episode/list`, {
        method: "POST",
        headers: {
            ...commonHeaders,
            "x-jike-access-token": accessToken,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            pid,
            limit: 20
        }),
    })
    const {data} = await response.json();
    return data
}

module.exports = {
    getEpisodeInfo,
    getFirstPageEpisodes
}