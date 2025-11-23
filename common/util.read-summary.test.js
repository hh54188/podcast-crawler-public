const path = require('path');
const fs = require('fs');

const {
    readEpisodeSummaryFromFile
} = require('./util');

const {updateEpisodeSummary} = require('../common/mysql-client');

async function main() {
    const episodeSummaries = await readEpisodeSummaryFromFile();
    await updateEpisodeSummary(episodeSummaries);

}

main()