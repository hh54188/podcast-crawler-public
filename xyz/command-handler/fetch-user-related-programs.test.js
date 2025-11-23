const {fetchUserSubscribedPrograms} = require('./fetch-user-subscribed-programs')

async function main() {
    await fetchUserSubscribedPrograms('6511b4a9edce67104adb890c')
}

main()