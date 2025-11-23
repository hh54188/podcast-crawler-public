const { RANKING_TYPE } = require('../ranking-type');
const moment = require('moment');

function twoDateDiffIs1Day(date1, date2) {
    return Math.abs((new moment((new moment(date1)).format('YYYY-MM-DD')))
        .diff(new moment((new moment(date2)).format('YYYY-MM-DD')), 'days')) === 1;
}

module.exports = function (pool) {
    return {
        async queryProgramRanking(type) {
            const [rows] = await pool.query(`
            select 
                pro.id as id,
                pro.title as programTitle,
                pro.xyzId as programId,
                pro.thumbnailBase64Value as thumbnail,
                pr.count as subCount,
                createdAt
            from program_ranking pr
            join program pro on pr.programId = pro.id
            where pr.type = ?
            order by subCount desc
            limit 100`.replace(/\n/g, ''), [type]);
            return rows;
        },
        async topProgramBySubCountSoFar() {
            await pool.query(`
                insert program_ranking (programId, count, crawledAt, platform, type) 
                select 
                    psc.programId, 
                    psc.xyzCount, 
                    psc.crawledAt,
                    'xyz',
                    ?
                from program_subscription_count psc
                join (
                    select programId, MAX(crawledAt) as crawledAt 
                    from program_subscription_count group by programId
                ) 
                as latest on latest.programId = psc.programId and latest.crawledAt = psc.crawledAt
                order by xyzCount desc
                limit 100;
            `.replace(/\n/g, ''), [RANKING_TYPE.PROGRAM_HAVE_MOST_SUBSCRIBERS]);

            await pool.query(`
                delete from program_ranking
                where createdAt NOT IN (
                    select createdAt from (
                        select createdAt from program_ranking 
                        where type = ? order by createdAt desc limit 1
                    ) as t
                ) and type = ?;
            `.replace(/\n/g, ''), [
                RANKING_TYPE.PROGRAM_HAVE_MOST_SUBSCRIBERS, 
                RANKING_TYPE.PROGRAM_HAVE_MOST_SUBSCRIBERS
            ]);
        },
        async topProgramByGainMostSubscribersLast3Days() {
            const [programRows] = await pool.query(`select * from program`);
            const insertRows = [];
            for (let i = 0; i < programRows.length; i++) {
                const program = programRows[i];
                const programId = program.id;

                const [subRows] = await pool.query(`
                    select * from program_subscription_count 
                    where programId = ? 
                    order by crawledAt desc limit 3
                `.replace(/\n/g, ''), [programId])

                if (subRows.length < 3) {
                    continue;
                }
                const [latest, second, third] = subRows;

                if (twoDateDiffIs1Day(latest.crawledAt, second.crawledAt) && twoDateDiffIs1Day(second.crawledAt, third.crawledAt)) {
                    insertRows.push([
                        programId,
                        latest.xyzCount - third.xyzCount,
                        latest.crawledAt,
                        'xyz',
                        RANKING_TYPE.PROGRAM_GAIN_MOST_SUBSCRIBERS_IN_LAST_3_DAYS
                    ])
                }
            }

            await pool.query(`
                insert into program_ranking (programId, count, crawledAt, platform, type) 
                values ?
            `.replace(/\n/g, ''), [insertRows]);
            
            await pool.query(`
                delete from program_ranking
                where createdAt NOT IN (
                    select createdAt from (
                        select createdAt from program_ranking 
                        where type = ? order by createdAt desc limit 1
                    ) as t
                ) and type = ?;
            `.replace(/\n/g, ''), [
                RANKING_TYPE.PROGRAM_GAIN_MOST_SUBSCRIBERS_IN_LAST_3_DAYS, 
                RANKING_TYPE.PROGRAM_GAIN_MOST_SUBSCRIBERS_IN_LAST_3_DAYS
            ]);
        },
    }
}