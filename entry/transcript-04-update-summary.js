const { updateEpisodeSummary } = require('../common/mysql-client')
const { readEpisodeSummaryFromFile } = require('../common/util');

async function main() {
    const episodeSummaries = await readEpisodeSummaryFromFile();
    await updateEpisodeSummary(episodeSummaries);
    console.log('Update episode summary done!')
}

module.exports = main;