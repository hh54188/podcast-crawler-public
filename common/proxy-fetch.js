const axios = require('axios');
const { HttpProxyAgent, HttpsProxyAgent } = require("hpagent");

async function singleFetchForProxy(url, port, nativeFetchOptions) {
    const proxy = `http://geonode_xxx@premium-residential.geonode.com:${port}`;

    const agentConfig = {
        proxy: proxy,
        keepAlive: false,
    };

    axios.defaults.httpAgent = new HttpProxyAgent(agentConfig);
    axios.defaults.httpsAgent = new HttpsProxyAgent(agentConfig);

    const { 
        method = 'GET',
        headers = { 'Content-Type': 'application/json' }, 
        body, 
    } = nativeFetchOptions || {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
        }
    };

    const axiosConfig = {
        url,
        method,
        headers,
    }

    if (method.toLowerCase() !== 'get' && body) {
        axiosConfig.data = JSON.parse(body)
    }

    const res = await axios(axiosConfig)

    res.text = async () => {
        return Promise.resolve(res.data)
    }

    res.json = async () => {
        return Promise.resolve(res.data)
    }

    res.success = res.status <= 299 && res.status >= 200

    if (res.status !== 200) {
        throw new Error(`Proxy fetch error, url: ${url}, status: ${res.status}`);
    }
    return res;
}

const proxyFetch = async (url, nativeFetchOptions) => {
    let startPort = 9000
    let result = ''

    while (startPort <= 9010) {
        try {
            result = await singleFetchForProxy(url, startPort, nativeFetchOptions);
            break;
        } catch (error) {
            console.log(error)
            startPort++;
        }
    }

    return result;
};

module.exports = {
    proxyFetch
}
