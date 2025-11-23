const { getUserOwnPodcast } = require('./user-check-own-podcast.js');

async function testFetchUserOwnPodcast(uid) {
    const userOwnPodcast = await getUserOwnPodcast(uid);
    console.log(userOwnPodcast);
}

// testFetchUserOwnPodcast('65605430edce67104aa49b1c') // Have no owned podcast
testFetchUserOwnPodcast('5e906ab2ededcc6a68d32aba') // Have owned podcast