const {fetch} = require('./my-fetch');

async function testJSONAPI() {
    const res = await fetch('https://randomuser.me/api/')
    console.log(res)
}

async function testHTML() {
    const html = await fetch('https://randomuser.me/')
    console.log(html)
}

async function main() {
    await testJSONAPI()
    await testHTML()
}

main()