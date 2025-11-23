const path = require('path');
const fs = require('fs');

const {
    downloadMediaFile,
} = require('./util');

async function main() {
    const destPath = path.resolve(path.join(__dirname, 'download'), 'test.m4a');
    await downloadMediaFile('https://jt.ximalaya.com//GKwRIRwJ_sp-AE36JQLKjcsW.m4a?channel=rss&album_id=5330446&track_id=724728998&uid=37362614&jt=https://audio.xmcdn.com/storages/9d38-audiofreehighqps/FF/93/GKwRIRwJ_sp-AE36JQLKjcsW.m4a', destPath);
}

main()