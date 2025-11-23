const {inserNewBatchKeyword} = require('../common/mysql-client');
const {KEYWORD_TYPE} = require('../common/keyword-type');

// !CAUTION:
// The FIRST element is the latest one.
// The LAST element is the oldest one.
const tempKeywords = [
    '沙丘',
    '妇女节',
    '除三害',
    '春节档',
    '春晚',
    '热辣滚烫',
    '飞驰人生',
    '年会不能停',
]

const permianentKeywords = [
    '女性',
    '电影',
    '工作',
    '创业',
    'AI',
    '品牌',
    '投资',
    '音乐',
    '家庭',
    '城市',
    '旅行',
    '感情',
    '美食',
    '健康',
    '日本',
    '北京',
    '上海',
    '孩子',
    '教育',
    '咖啡',
    '科技',
    '年轻人',
    '亲密关系',
    '心理',
]

async function main() {
    await inserNewBatchKeyword(tempKeywords, KEYWORD_TYPE.TEMP);
    await inserNewBatchKeyword(permianentKeywords, KEYWORD_TYPE.PERMANENT);
}

main()