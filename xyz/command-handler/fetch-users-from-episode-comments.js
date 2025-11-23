
const _ = require('lodash');
const {COMMAND_TYPE} = require('../../common/command-type')
const {sleep} = require('../../common/util');
const {getAllComment} = require('../comment');
const {getFirstPageEpisodes} = require('../episode-info')
const {sendToQueueInBatch} = require('../../common/queue-service');

async function fetchUsersFromEpisodeComments(pid) {
    await sleep();
    const episodes = await getFirstPageEpisodes(pid);
    const sortedEpisodes = _.sortBy(episodes, ['commentCount']);
    const episodeWithMostComments = sortedEpisodes[sortedEpisodes.length - 1];
    const episodeId = episodeWithMostComments.eid;

    const comments = await getAllComment(episodeId);
    const authorList = []
    for (let i = 0; i < comments.length; i++) {
        const comment = comments[i];
        const { author, replies } = comment
        authorList.push(author);
        replies.map((reply) => {
            const { author } = reply
            authorList.push(author);
        })
    }

    await sendToQueueInBatch(authorList.map((author) => ({ body: {
        command: COMMAND_TYPE.FETCH_USER_RELATED_PROGRAMS,
        payload: {
            name: author.nickname,
            userId: author.uid,
            location: author.ipLoc ?? null,
            gender: author.gender ?? null,
        }
      }})));
}

module.exports = {
    fetchUsersFromEpisodeComments
}
