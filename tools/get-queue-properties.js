const { getProperties } = require('../common/queue-service')

async function main() {
    const reuslt = await getProperties();
    console.log(reuslt);
}

main()
