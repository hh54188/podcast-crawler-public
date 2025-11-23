const { sleep } = require('../util')
const { KEYWORD_TYPE } = require('../keyword-type');

module.exports = function (pool) {
    return {
        async getAllKeywords() {
            const [rows] = await pool.query(`
                select keyword, type
                from keyword
                order by createdAt desc
            `.replace(/\n/g, ''));
            return rows;
        },
        async inserNewBatchKeyword(keywordArray, type) {
            async function insertSingleKeyword(keyword, type) {
                await pool.query(`
                    insert keyword (keyword, type)
                    values (?, ?)
                `.replace(/\n/g, ''), [keyword, type]);
            }

            for (let i = keywordArray.length - 1; i >= 0; i--) {
                const keyword = keywordArray[i];
                await insertSingleKeyword(keyword, type);
                await sleep(2);
            }
        },
    }
}