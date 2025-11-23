const { refreshTokens  } = require('./refresh-token');

async function main() {
  const { accessToken } = await refreshTokens();
  console.log(accessToken)
}

main()