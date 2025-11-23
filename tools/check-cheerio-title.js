const cheerio = require('cheerio');

async function main() {
    const url = 'https://www.xiaoyuzhoufm.com/podcast/655c303e304fdb5c4434ea9b'
    const response = await fetch(url)

    const html = await response.text();
    const $ = cheerio.load(html);

    if ($('title').text() === '找不到了') {
        console.log('Title is not found');
    }
}

main();
