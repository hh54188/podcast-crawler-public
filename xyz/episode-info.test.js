const { getEpisodeInfo } = require('./episode-info');
const { refreshTokens } = require('./refresh-token');

async function testFetchEpisodeInfo() {
    const episodeInfo = await getEpisodeInfo('66287b79c3e09d8f371817e7');
    console.log(episodeInfo);
}

testFetchEpisodeInfo()