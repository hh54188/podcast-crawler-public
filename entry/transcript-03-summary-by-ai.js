const path = require('path');
const fs = require('fs');
const { readEpisodeSummaryFromFile, sleep } = require('../common/util');

const apiKey = process.env.BAIDU_API_KEY || 'YOUR_BAIDU_API_KEY_HERE';
const secretKey = process.env.BAIDU_SECRET_KEY || 'YOUR_BAIDU_SECRET_KEY_HERE';

async function getToken() {
    // Doc: https://cloud.baidu.com/doc/WENXINWORKSHOP/s/Ilkkrb0i5
    try {
        const response = await fetch(`https://aip.baidubce.com/oauth/2.0/token?grant_type=client_credentials&client_id=${apiKey}&client_secret=${secretKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        })
        const { access_token } = await response.json();
        return access_token;
    } catch (e) {
        console.log('Failed to get token:', e)
        throw e;
    }
}

async function sendRequestToBaiduChat(messages) {
    // Doc: https://cloud.baidu.com/doc/WENXINWORKSHOP/s/llsr6hjxo
    const accessToken = await getToken();
    const url = `https://aip.baidubce.com/rpc/2.0/ai_custom/v1/wenxinworkshop/chat/ernie-3.5-8k-0205?access_token=${accessToken}`
    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            messages,
        })
    })
    const data = await response.json();
    return data.result;
}

async function main() {
    const episodeSummaries = await readEpisodeSummaryFromFile();
    for (let i = 0; i < episodeSummaries.length; i++) {
        const { summary, xyzId } = episodeSummaries[i];
        console.log('----------- Episode ID:', xyzId, '-----------');
        const paragraphs = [];
        const summaryParagraphs = summary.split('\n');
        for (let j = 0; j < summaryParagraphs.length; j++) {
            const paragraph = summaryParagraphs[j];
            if (!paragraph.trim()) {
                continue;
            }
            paragraphs.push(paragraph);
        }

        const paragraphSummaries = [];

        for (let k = 0; k < paragraphs.length; k++) {
            const paragraph = paragraphs[k];
            const messages = [{
                role: 'user',
                content: `帮我用不超过200字的长度总结一下段文字，可以忽略其中的错别字，或者语句不通，或者缺少标点符号部分：${paragraph}`
            }]
            const responseText = await sendRequestToBaiduChat(messages);
            paragraphSummaries.push(responseText);
        }

        const summaryByAI = paragraphSummaries.join('\n');
        const messages = [{
            role: 'user',
            content: `帮我总一下段文字，可以忽略其中的错别字，或者语句不通，或者缺少标点符号部分：${summaryByAI}`
        }]
        const responseText = await sendRequestToBaiduChat(messages);
        console.log('Summary by AI:', responseText);
        const targetFile = path.resolve(__dirname, `../downloads/${xyzId}.txt`);
        fs.writeFileSync(targetFile, responseText, 'utf-8');
    }
}

module.exports = main;