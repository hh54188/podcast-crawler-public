const { sendToQueue } = require('../common/queue-service')

async function main() {
    // {"command":"FETCH_PROGRAM","payload":{"pid":"5e2839ca418a84a0462431b7"}}
    await sendToQueue({
        body: {
            command: 'FETCH_PROGRAM',
            payload: {
                pid: '5e2839ca418a84a0462431b7'
            }
        }
    })

    // {"command":"FETCH_USERS_FROM_EPISODE_COMMENTS","payload":{"pid":"5e2839ca418a84a0462431b7"}}
    await sendToQueue({
        body: {
            command: 'FETCH_USERS_FROM_EPISODE_COMMENTS',
            payload: {
                pid: '5e2839ca418a84a0462431b7'
            }
        }
    })
}

main()