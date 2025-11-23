const { proxyFetch } = require('./proxy-fetch')

async function myFetch(url, options) {
    const response = await proxyFetch(url, options)

    if (response.status >= 400) {
        throw new Error(`Fetch Error, url: ${url}, status: ${response.status}`);
    }

    return response;
}



module.exports = {
    fetch: myFetch
}