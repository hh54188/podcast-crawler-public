const { getFirstPageComment} = require("./comment.js");
const {refreshTokens} = require("./refresh-token.js");

async function testComment() {
    const {accessToken} = await refreshTokens();
    const data = await getFirstPageComment(accessToken, '656672dddb151455a3bdf4d4');
    console.log(data);
}

testComment()