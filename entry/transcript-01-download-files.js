const { getEpisodeInfo } = require('../xyz/episode-info')
const { queryEpisodeRanking } = require('../common/mysql-client')
const { RANKING_TYPE } = require('../common/ranking-type')
const { sleep, downloadMediaFile } = require('../common/util');
const path = require('path');
const fs = require('fs');

const programBlackList = [
    '60de7c003dd577b40d5a40f3'
]

async function main() {
    const topEpisdeByPlayCountPubedLast24Hours = await queryEpisodeRanking(RANKING_TYPE.EPISODE_PUBED_IN_LAST_24_HOURS_BY_PLAY_COUNT);
    const topEpisdeByPlayCountPubedLast7Days = await queryEpisodeRanking(RANKING_TYPE.EPISODE_PUBED_IN_LAST_7_DAYS_BY_PLAY_COUNT);
    const first10Episodes = topEpisdeByPlayCountPubedLast24Hours.slice(0, 0)
                            .concat(topEpisdeByPlayCountPubedLast7Days.slice(0, 10));

    const episodesWithSummaryIsNotNull = first10Episodes.filter(episode => {
        return !episode.episodeSummary && episode.episodeDuration < 3600 * 3;
    });
    let invalidEpisodeCount = 0;
    console.log('Episodes without summary length:', episodesWithSummaryIsNotNull.length)

    for (let i = 0; i < episodesWithSummaryIsNotNull.length; i++) {
        const { episodeId } = episodesWithSummaryIsNotNull[i];
        try {
            console.log(`--------- EpisodeId: ${episodeId} ---------`)
            const { media, payType } = await getEpisodeInfo(episodeId);

            if (!media) {
                invalidEpisodeCount++;
                throw new Error('No media found');
                
            }

            if (payType && payType.toLowerCase() !== 'free') {
                invalidEpisodeCount++;
                throw new Error('Paid episode');
            }

            if (media.source && media.source.mode.toLowerCase === 'private') {
                invalidEpisodeCount++;
                throw new Error('Private media');
            }

            const fileUrl = media.source?.url;
            const backupUrl = media.backupSource?.url;

            if (!fileUrl && !backupUrl) {
                invalidEpisodeCount++;
                throw new Error('No file url found');
            }

            try {
                if (fileUrl) {
                    const fileSuffix = fileUrl.split('.').pop();
                    const fileName = `${episodeId}.${fileSuffix}`;
                    const destPath = path.resolve(__dirname, `../downloads/${fileName}`);

                    await downloadMediaFile(fileUrl, destPath);
                }
            } catch (e) {
                if (backupUrl) {
                    const fileSuffix = fileUrl.split('.').pop();
                    const fileName = `${episodeId}.${fileSuffix}`;
                    const destPath = path.resolve(__dirname, `../downloads/${fileName}`);

                    await downloadMediaFile(backupUrl, destPath);
                    continue;
                }
                invalidEpisodeCount++;
                throw new Error('Failed to download media file', fileUrl, e);
            }
        } catch (e) {
            console.error(e);
        }
        await sleep();
    }
    
    console.log('Downloaded all files');
    return episodesWithSummaryIsNotNull.length - invalidEpisodeCount;
}

module.exports = main;