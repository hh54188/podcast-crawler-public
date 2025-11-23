const {proxyFetch} = require('./proxy-fetch')

async function main() {
    const url = 'https://www.xiaoyuzhoufm.com/podcast/5f6d8d9b5d0a6b0001c4b9c4';
    const htmlString = await proxyFetch(url);
    console.log(htmlString)
}

main();