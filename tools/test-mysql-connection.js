const {pool} = require('../common/mysql-client');

async function main() {
    const [rows] = await pool.query(`SHOW DATABASES;`);
    console.log(rows);
}

main()