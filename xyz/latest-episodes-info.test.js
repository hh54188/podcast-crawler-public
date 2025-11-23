const {fetch} = require('../common/my-fetch')

async function main() {
    const url = `https://www.xiaoyuzhoufm.com/podcast/640268a986730b81736b8ba8`
    const response = await fetch(url, {
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.3'
        }
    })
    if (response.status !== 200) {
        const responseText = await response.text();
        throw new Error(`Visit Program Detail Web Page Error, url: ${url}, status: ${response.status}, response text: ${responseText}`);
    }
    const html = await response.text();
    console.log(html)
    console.log(response.status)
}

main()