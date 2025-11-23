const {findProgramThumbnailBase64IsEmpty} = require('../common/mysql-client')
const {fetchImageAndConvert2Base64}  = require('../xyz/fetch-program-cover-thumbnail')
const {sleep} = require('../common/util')

async function scanProgramNeedToUpdateThumbnail() {
    const programs = await findProgramThumbnailBase64IsEmpty();
    for(let i = 0; i < programs.length; i++) {
        const program = programs[i];
        await sleep()
        if (program.thumbnailUrl) {
            await fetchImageAndConvert2Base64(program.id, program.thumbnailUrl);
        }
    }
}

module.exports = {
    scanProgramNeedToUpdateThumbnail,
}