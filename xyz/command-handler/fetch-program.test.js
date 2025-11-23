const {fetchProgram} = require('./fetch-program');

async function main() {
    const programId = '5e2946c5418a84a0463972a4'
    await fetchProgram(programId);
}

main();