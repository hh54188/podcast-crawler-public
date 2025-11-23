const {
    computeEpisodeByKeyword, 
    queryEpisodeByKeyword
} = require('../common/mysql-client')

async function testGenerateKeywordRanking() {
    const keyword = '创业';
    await computeEpisodeByKeyword(keyword);
    const rows = await queryEpisodeByKeyword(keyword);
    console.log(rows);
}

testGenerateKeywordRanking();