const {
    getAllKeywords,
    computeEpisodeByKeyword
} = require('../common/mysql-client');

async function updateKeywordsRelatedEpisodes() {
    const keywordRows = await getAllKeywords();

    for (let i = 0; i < keywordRows.length; i++) {
        const keywordRow = keywordRows[i];
        await computeEpisodeByKeyword(keywordRow.keyword);
    }
}

module.exports = {
    updateKeywordsRelatedEpisodes
}