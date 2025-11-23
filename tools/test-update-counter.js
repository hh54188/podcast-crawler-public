const {updateCounter} = require('../common/mysql-client')

async function main() {
    await updateCounter();
}

main();