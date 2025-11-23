const cheerio = require('cheerio');
const { getEpisodeInfo } = require('./episode-info')
const { getProgramInfo } = require('./program-info')
const { convertTimeStrToMySQLTimestamp, sleep } = require('../common/util')
const { saveEpisodeInfo, saveSubscriptionsFromXyz, batchUpdateEpisodePlatformStats } = require('../common/mysql-client')
const { sendToQueue } = require('../common/sql-queue-service')
const { fetch } = require('../common/my-fetch')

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
    return data2save;
}

async function getSavedDataFromHTML($, a, eid) {
    const stats = $(a).find('.stat');
    const playCount = $(stats[0]).text();
    const commentCount = $(stats[1]).text();
    const description = $(a).find('.info .description').text();
    const data2save = {
        eid,
        title: $(a).find('.info .title').text(),
        description,
        showNotes: description,
        duration: '',
        playCount,
        commentCount,
        clapCount: '',
        favoriteCount: '',
        pubDate: convertTimeStrToMySQLTimestamp($(a).find('time').attr('datetime')),
        payType: '',
    }
    return data2save;
}

async function fetchLatestEpisodesInfoByProgram(xyzId, programId) {
    sleep();
    const url = `https://www.xiaoyuzhoufm.com/podcast/${xyzId}`;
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

    await saveSubscriptionsFromXyz({
        programId,
        xyzCount: subCount,
    })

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

        const episodeId = await saveEpisodeInfo(xyzId, 'xyz', data2save)
        data2saveArr.push({
            ...data2save,
            episodeId,
        });
    }
    const insertSQL = await batchUpdateEpisodePlatformStats(data2saveArr)
    if (insertSQL) {
        sendToQueue({
            body: insertSQL
        });
    }
}

module.exports = {
    fetchLatestEpisodesInfoByProgram,
    getSavedDataFromRemote
}