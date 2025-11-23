const { getFirstPageEpisodes} = require('./episode-info');

async function testFetchEpisodeInfo() {
    const firstPageEpisodes = await getFirstPageEpisodes('60d88c81abbb931269026ee9');
    console.log(firstPageEpisodes);
}

testFetchEpisodeInfo()