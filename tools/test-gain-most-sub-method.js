const {topProgramByGainMostSubscribersLast3Days} = require('../common/mysql-client')

async function main() {
    await topProgramByGainMostSubscribersLast3Days();
}

main()