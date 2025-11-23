const sharp = require('sharp');
const { saveThumbnailBase64Value } = require('../common/mysql-client')
const {fetch} = require('../common/my-fetch')

async function fetchImageAndConvert2Base64(id, url) {
    const file = await fetch(url);
    if (file.status !== 200) {
        console.log(`Failed to fetch thumbnail ${url}`);
        return;
    }
    try {
        const fileBuffer = Buffer.from(await file.arrayBuffer());
        const resizedImage = await sharp(fileBuffer)
            .resize(45, 45)
            .jpeg()
            .toBuffer();

        await saveThumbnailBase64Value(resizedImage.toString('base64'), id)
    } catch (e) {
        console.log(new Date, 'Fetching thumbnail error', id, url, e.toString())
    }

}

module.exports = {
    fetchImageAndConvert2Base64,
}