const {fetchDiscoveryList} = require("./discovery-list.js");

async function main() {
    try {
        const discoveryList = await fetchDiscoveryList('wrong-token');
    } catch(err) {
        console.log('-----------------')
        console.log(err)
    }
}

main();