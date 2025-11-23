const { commonHeaders } = require("./common.js");
const fs = require('fs');
const path = require('path');
const {fetch} = require('../common/my-fetch.js');

const TOKEN_FILE_NAME = 'token.json';

function getLastUsedTokens() {
  let accessToken = 'YOUR_ACCESS_TOKEN_HERE'
  let refreshToken = 'YOUR_REFRESH_TOKEN_HERE'

  if (fs.existsSync(path.join(__dirname, `./${TOKEN_FILE_NAME}`))) {
    const tokenFileContent = fs.readFileSync(path.join(__dirname, `./${TOKEN_FILE_NAME}`), 'utf8');
    const tokens = JSON.parse(tokenFileContent);

    lastRefreshTime = tokens.lastRefreshTime;
    accessToken = tokens.accessToken;
    refreshToken = tokens.refreshToken;
  }

  return { accessToken, refreshToken, lastRefreshTime };
}

async function refreshTokens() {
  const { 
    accessToken: oldAccessToken,
    refreshToken: oldRefreshToken,
    lastRefreshTime,
  } = getLastUsedTokens();
  
  const timeDiff = Date.now() - lastRefreshTime;
  if (timeDiff < 1000 * 60 * 20) {
    return { 
      accessToken: oldAccessToken, 
      refreshToken: oldRefreshToken 
    };
  }

  const response = await fetch("https://api.xiaoyuzhoufm.com/app_auth_tokens.refresh", {
    method: "POST",
    headers: {
      ...commonHeaders,
      "x-jike-refresh-token": oldRefreshToken,
      "x-jike-access-token": oldAccessToken,
    },
  })
  const data = await response.json();
  const success = data.success;
  if (!success) {
    console.log("Failed to refresh tokens, status code: ", response.status)
    return {
      accessToken: oldAccessToken,
      refreshToken: oldRefreshToken,
    }
  }
  const accessToken = data["x-jike-access-token"];
  const refreshToken = data["x-jike-refresh-token"];
  fs.writeFileSync(
    path.join(__dirname, `./${TOKEN_FILE_NAME}`), 
    JSON.stringify({ 
      accessToken, 
      refreshToken,
      lastRefreshTime: Date.now(),
    }, null, 2));
  return { accessToken, refreshToken };
}

module.exports = {
  refreshTokens,
}