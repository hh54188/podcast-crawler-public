const {sleep, createProgram2SaveObj} = require('../../common/util');
const {getUserSubscription} = require('../user-subscription');
const {getUserOwnPodcast} = require('../user-check-own-podcast');
const {
    fetchRecentPlayedPodcasts,
    checkRecentPlayedPodcasts
} = require('../listened-podcasts');
const {
    saveProgramFromXyz,
    deleteUserSubscriptionFromXyz,
    saveUserSubscriptionFromXyz,
    queryUserByXyzUserId,
    queryProgramsByXyz,
    saveUserInfoFromXyz,
    saveSubscriptionsFromXyz,
} = require('../../common/mysql-client');

async function fetchSubscribedPrograms(payload) {
    const {
        name,
        userId: xyzUserId,
        location,
        gender
    } = payload
    await sleep();
    const subscriptions = await getUserSubscription(xyzUserId);
    for (let i = 0; i < subscriptions.length; i++) {
        const programInfo = subscriptions[i];
        const program2Save = createProgram2SaveObj(programInfo)
        await saveProgramFromXyz(program2Save)
        const [programRows] = await queryProgramsByXyz(program2Save.xyzId);
        subscriptions[i].programId = programRows[0].id;
        await saveSubscriptionsFromXyz({
            programId: programRows[0].id,
            xyzCount: programInfo.subscriptionCount,
        })
    }
    await saveUserInfoFromXyz({
        name,
        userId: xyzUserId,
        location,
        gender,
    });
    const [userRows] = await queryUserByXyzUserId(xyzUserId);
    const user = userRows[0];
    await deleteUserSubscriptionFromXyz(user.id);
    if (subscriptions.length === 0) {
        return;
    }
    await saveUserSubscriptionFromXyz(user.id, subscriptions);
}

async function fetchOwnedPodcasts(xyzUserId) {
    await sleep();
    const ownedPodcasts = await getUserOwnPodcast(xyzUserId)
    if (ownedPodcasts.length === 0) {
        return;
    }
    for (let i = 0; i < ownedPodcasts.length; i++) {
        const programInfo = ownedPodcasts[i];
        const program2Save = createProgram2SaveObj(programInfo)
        await saveProgramFromXyz(program2Save)
    }
}

async function fetchUserRecentPlayedPodcasts(xyzUserId) {
    await sleep();
    const {isRecentPlayedHidden} = await checkRecentPlayedPodcasts(xyzUserId)
    if (isRecentPlayedHidden) {
        return;
    }
    const list = await fetchRecentPlayedPodcasts(xyzUserId)
    if (list.data && list.data.length) {
        for (let i = 0; i < list.data.length; i++) {
            const {episode: {podcast: programInfo}} = list.data[i]
            if (programInfo) {
                const program2Save = createProgram2SaveObj(programInfo)
                await saveProgramFromXyz(program2Save)
            }
        }
    }
}

async function fetchUserRelatedPrograms(payload) {
    await fetchSubscribedPrograms(payload);
    await fetchOwnedPodcasts(payload.userId);
    await fetchUserRecentPlayedPodcasts(payload.userId);
}

module.exports = {
    fetchUserRelatedPrograms
}
