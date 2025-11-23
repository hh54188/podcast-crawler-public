const cheerio = require('cheerio');
const { getEpisodeInfo } = require('../xyz/episode-info')
const { getProgramInfo } = require('../xyz/program-info')
const { convertTimeStrToMySQLTimestamp, sleep } = require('../common/util')

async function getSavedDataFromRemote(eid) {
    const { title, description, shownotes, duration, playCount, commentCount, favoriteCount, pubDate, clapCount, payType } = await getEpisodeInfo(eid);
    const data2save = {
        eid,
        title,
        description,
        showNotes: shownotes,
        duration,
        playCount,
        commentCount,
        favoriteCount,
        pubDate: convertTimeStrToMySQLTimestamp(pubDate),
        clapCount,
        payType,
    }
    console.log(data2save)
    return data2save;
}

async function main() {
    const url = `https://www.xiaoyuzhoufm.com/podcast/6613f16b940db25b32cc1b4c`;
    const response = await fetch(url)
    if (response.status !== 200) {
        const responseText = await response.text();
        throw new Error(`Visit Program Detail Web Page Error, url: ${url}, status: ${response.status}, response text: ${responseText}`);
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    if ($('title').text() === '找不到了') {
        throw new Error(`Program Not Found Error, url: ${url}`);
    }

    let subCount = $('.subscription .digit').text();
    if (isNaN(parseInt(subCount))) {
        // There is another possibility cannot get subscription count:
        // https://www.xiaoyuzhoufm.com/podcast/6502d1fbfde1d34edd2411c3
        if ($('title').text() !== '找不到了') {
            await sleep();
            const { subscriptionCount } = await getProgramInfo(xyzId)
            subCount = subscriptionCount;
        }

        if (!subCount) {
            throw new Error(`Get program subscription count error, url: ${url}, count: ${subCount}`);
        }
    }

    const aTags = Array.from($('a'));
    const data2saveArr = [];

    for (let i = 0; i < aTags.length; i++) {
        const a = aTags[i];
        const href = a.attribs.href;
        const eid = href.split('/').pop();
        const publishTime = $(a).find('time').attr('datetime')

        if (+new Date - +new Date(publishTime) > 1000 * 60 * 60 * 24 * 7 * 2 || !eid) {
            continue;
        }

        let data2save = null;
        try {
            data2save = await getSavedDataFromRemote(eid);
            if (!data2save.title) {
                throw new Error(`No episode title error, eid: ${eid}, url: ${url}`);
            }
            await sleep();
        } catch (e) {
            data2save = getSavedDataFromHTML($, a, eid);
        }

        if (!data2save.eid) {
            throw new Error(`No episode eid error, url: ${url}`);
        }

        data2saveArr.push({
            ...data2save,
        });
    }
}

main();