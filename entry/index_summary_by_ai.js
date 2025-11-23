const { spawnSync } = require('child_process')
const {sleep} = require('../common/util')
const path = require('path')

const deleteAllFiles = require('./transcript-00-delete-all-files')
const downloadFiles = require('./transcript-01-download-files')
const summaryByAI = require('./transcript-03-summary-by-ai')
const updateSummary = require('./transcript-04-update-summary')


async function transcriptJob() {
    await deleteAllFiles()
    const downloadedFileLength = await downloadFiles();
    if (!downloadedFileLength) {
        console.log('No file downloaded, skip transcript job')
        return
    }
    const transcriptPythonFilePath = path.resolve(__dirname, './transcript-02.py')
    await spawnSync('py', [transcriptPythonFilePath], { stdio: 'inherit' })
    await summaryByAI()
    await updateSummary()
}

async function main() {
    while (true) {
        console.log('---------- Start transcript job, time is', new Date(), ' ----------')
        try {
            await transcriptJob()
        } catch (e) {
            console.error(e)
            await sleep()
        }
        await sleep(60 * 5)
    }
}

main()