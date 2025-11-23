const fs = require('fs');
const path = require('path');
const { Readable } = require('stream');
const { finished } = require('stream/promises');
const { fetch } = require('./my-fetch.js');

function sleep(seconds = 5) {
  return new Promise(resolve => setTimeout(resolve, seconds * 1000));
}

function convertTimeStrToMySQLTimestamp(str) {
  return new Date(str).toISOString().slice(0, 19).replace('T', ' ');
}

function createProgram2SaveObj(programInfo) {
  return {
    title: programInfo.title,
    shortDescription: programInfo.brief ?? programInfo.description,
    description: programInfo.description,
    thumbnailUrl: programInfo.image.thumbnailUrl,
    totalEpisodesCount: programInfo.episodeCount,
    lastEpisodePublishedAt: programInfo.latestEpisodePubDate
      ? convertTimeStrToMySQLTimestamp(programInfo.latestEpisodePubDate)
      : null,
    xyzId: programInfo.pid,
  }
}

const downloadMediaFile = (async (url, destPath) => {
  const res = await fetch(url);
  if (res.status !== 200) {
    throw new Error(`Failed to download file: ${res.statusText}`);
  }

  if (fs.existsSync(destPath)) {
    fs.unlinkSync(destPath);
  }

  const fileStream = fs.createWriteStream(destPath, { flags: 'wx' });
  await finished(Readable.fromWeb(res.body).pipe(fileStream));
});

async function readEpisodeSummaryFromFile() {
  const targetDir = path.resolve(__dirname, '../downloads');
  const files = fs.readdirSync(targetDir).filter(file => file.endsWith('.txt'));
  const episodeSummaries = [];

  for (const file of files) {
    const episodeId = file.split('.').shift();
    const filePath = path.resolve(targetDir, file);
    const fileContent = fs.readFileSync(filePath, 'utf-8');

    episodeSummaries.push({ 
      xyzId: episodeId, 
      summary: fileContent 
    }); 
  }

  return episodeSummaries;
}


module.exports = {
  sleep,
  convertTimeStrToMySQLTimestamp,
  createProgram2SaveObj,
  downloadMediaFile,
  readEpisodeSummaryFromFile
}
