const _ = require("lodash");
const { commonHeaders } = require("./common.js");
const {sleep} = require("../common/util");
const { refreshTokens } = require('./refresh-token.js');
const {fetch} = require('../common/my-fetch.js');

async function getFirstPageComment(accessToken, eid) {
    const response = await fetch('https://api.xiaoyuzhoufm.com/v1/comment/list-primary', {
        method: "POST",
        headers: {
            ...commonHeaders,
            "x-jike-access-token": accessToken,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            "owner": {
                "type": "EPISODE",
                "id": eid
            },
            "order": "HOT"
        }),
    })
    const data = await response.json();
    return data;
}

async function getAllComment(eid) {
    const {accessToken} = await refreshTokens();
    const result = [];
    const firstPageCommentsResponse = await getFirstPageComment(accessToken, eid);
    let loadMoreKey = firstPageCommentsResponse.loadMoreKey;
    result.push(firstPageCommentsResponse.data);

    if (loadMoreKey) {
        await sleep();
        const nextPageResponse = await fetch('https://api.xiaoyuzhoufm.com/v1/comment/list-primary', {
            method: "POST",
            headers: {
                ...commonHeaders,
                "x-jike-access-token": accessToken,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                "owner": {
                    "type": "EPISODE",
                    "id": eid
                },
                "order": "HOT",
                loadMoreKey,
            }),
        })
        const response = await nextPageResponse.json();
        loadMoreKey = response.loadMoreKey;
        result.push(response.data);
    }

    return _.flatten(result);
}


module.exports = {
    getFirstPageComment,
    getAllComment
}
