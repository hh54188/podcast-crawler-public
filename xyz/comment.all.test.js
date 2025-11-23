const { getAllComment } = require("./comment.js");

async function testComment() {
    const comments = await getAllComment('656672dddb151455a3bdf4d4');
    const result = []
    comments.forEach((comment) => {
        const { author, replies } = comment
        result.push(author);
        replies.map((reply) => {
            const { author } = reply
            result.push(author);
        })
    });
    console.log(result);
}

testComment()