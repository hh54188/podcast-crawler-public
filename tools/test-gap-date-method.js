const moment = require('moment');

function twoDateDiffIs1Day(date1, date2) {
    return Math.abs((new moment((new moment(date1)).format('YYYY-MM-DD')))
        .diff(new moment((new moment(date2)).format('YYYY-MM-DD')), 'days')) === 1;
}

console.log(twoDateDiffIs1Day('2024-03-19 03:50:41', '2024-03-18 02:53:45'))
console.log(twoDateDiffIs1Day('2024-03-18 02:53:45', '2024-03-17 02:26:02'))
