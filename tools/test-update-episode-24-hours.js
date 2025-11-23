const {updateEpisodesPubedIn24Hours} = require('../entry/update-latest-episodes')

async function main() {
    await updateEpisodesPubedIn24Hours();
}

main()