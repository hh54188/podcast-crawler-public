const {inserNewBatchKeyword} = require('../../common/mysql-client');
const {KEYWORD_TYPE} = require('../../common/keyword-type');

// !CAUTION:
// The FIRST element is the latest one.
// The LAST element is the oldest one.
const keywords = [
    '春节档',
    '春晚',
    '热辣滚烫',
    '飞驰人生',
    '年会不能停',
]

async function main() {
    await inserNewBatchKeyword(keywords, KEYWORD_TYPE.TEMP);
}

main()