const { getSavedDataFromRemote } = require('../xyz/latest-episodes-info')
const { saveEpisodeInfo } = require('../common/mysql-client')
const { getEpisodeInfo} = require('../xyz/episode-info')

async function main() {
    const eid = '660d7f554f66d1c1daec5a59';
    const xyzId = '5e280faa418a84a0461f9ad8';
    const data2save = await getSavedDataFromRemote(eid);
    const episodeId = await saveEpisodeInfo(xyzId, 'xyz', data2save)
    console.log(episodeId)
}

main()