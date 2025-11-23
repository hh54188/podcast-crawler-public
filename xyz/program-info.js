const { commonHeaders } = require("./common.js");
const { refreshTokens } = require('./refresh-token.js');
const {fetch} = require('../common/my-fetch.js');

async function getProgramInfo(pid) {
    const { accessToken } = await refreshTokens();
    const response = await fetch(`https://api.xiaoyuzhoufm.com/v1/podcast/get?pid=${pid}`, {
        headers: {
            ...commonHeaders,
            "x-jike-access-token": accessToken,
        },
    })
    const { data } = await response.json();
    return data;
}

module.exports = {
    getProgramInfo
}