const {fetchFirstPageEpisodes} = require('./fetch-first-page-episodes');

async function main() {
    const programId = '6540c81e9cb67569a2f99856'
    await fetchFirstPageEpisodes(programId);
}

main()