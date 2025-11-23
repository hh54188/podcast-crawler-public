const mysql = require('mysql2/promise');
const {pool} = require('../common/mysql-client');
const fs = require('fs')

const sqlFiles = fs.readdirSync(__dirname).filter(file => file.endsWith('.sql')).sort();
const sqlContents = sqlFiles.map(file => fs.readFileSync(`${__dirname}/${file}`, 'utf-8'));

sqlContents.forEach((sql, index) => {
    sqlContents[index] = sql.replace(/--.*\r\n/g, '');
});

sqlContents.forEach((sql, index) => {
    sqlContents[index] = sql.replace(/\r\n/g, '');
});

const executeSql = async (sqlContents) => {
    for (let i = 0; i < sqlContents.length; i++) {
        const sql = sqlContents[i]
        const sqlStatements = sql.split(';');
        sqlStatements.pop();

        for (let j = 0; j < sqlStatements.length; j++) {
            const sqlStatement = sqlStatements[j];
            await pool.query(sqlStatement);
        }
    }
    process.exit(0);
}

executeSql(sqlContents)
