const { commonHeaders } = require("./common.js");
const { refreshTokens } = require("./refresh-token.js");
const {fetch} = require('../common/my-fetch.js');

async function getUserSubscription(uid) {
    const {accessToken} = await refreshTokens();
    const response = await fetch(`https://api.xiaoyuzhoufm.com/v1/subscription/list`, {
        method: "POST",
        headers: {
            ...commonHeaders,
            "x-jike-access-token": accessToken,
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            sortOrder: "desc",
            limit: 100,
            uid,
            sortBy: "subscribedAt"
        }),
    })
    const { data } = await response.json();
    return data;
}

module.exports = {
    getUserSubscription
}