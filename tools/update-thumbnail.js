const {scanProgramNeedToUpdateThumbnail} = require('../entry/convert-thumbnail-to-base64')

async function main() {
    await scanProgramNeedToUpdateThumbnail();
}

main();