const { getProgramInfo } = require("./program-info.js");

async function testGetProgramInfo() {
    const pid = '6527861536a1383a663d3d37';
    const programInfo = await getProgramInfo(pid);
    console.log(programInfo);
}

testGetProgramInfo();

