const {
    checkRecentPlayedPodcasts,
    fetchRecentPlayedPodcasts
} = require('./listened-podcasts')
async function main() {
    const uid = '5e906ab2ededcc6a68d32aba'
    const {isRecentPlayedHidden} = await checkRecentPlayedPodcasts(uid)
    if (!isRecentPlayedHidden) {
        const list = await fetchRecentPlayedPodcasts(uid)
        if (list.data && list.data.length) {
            for (let i = 0; i < list.data.length; i++) {
                const {episode: {podcast}} = list.data[i]
                console.log(podcast)
            }
        }
    }
}

main()
