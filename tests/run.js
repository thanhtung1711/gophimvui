// Run with: node tests/run.js
var V = require('../js/vn-text.js');
var CASES = require('./vn-text-cases.js');
var fails = 0, count = 0;
function check(name, got, want) {
  count++;
  if (got !== want) { fails++; console.log('FAIL ' + name + ': got ' + got + ', want ' + want); }
}

CASES.forEach(function (c) {
  c.steps.forEach(function (s, i) {
    var r = V.judge(s, c.target);
    if (i === c.steps.length - 1) check(c.name, r, c.expect);
    else if (!c.allowWrong) check(c.name + ' [' + s + ']', r === 'wrong', false);
  });
});

CASES.SCHEME_CASES.forEach(function (c) {
  var prev = '', found = null;
  c.events.forEach(function (e) { found = found || V.detectScheme(prev, e[1], e[0]); prev = e[1]; });
  check(c.name, found, c.expect);
});

// [box value, target, scheme, next key]
[['', 'lá', 'telex', 'l'], ['l', 'lá', 'telex', 'a'], ['la', 'lá', 'telex', 's'], ['la', 'lá', 'vni', '1'],
 ['lá', 'lá', 'vni', ' '], ['là', 'lá', 'telex', 's'], ['lo', 'lá', 'telex', 'Backspace'],
 ['d', 'đá', 'telex', 'd'], ['d', 'đá', 'vni', '9'], ['đ', 'đá', 'vni', 'a'], ['da', 'đá', 'vni', '9'],
 ['đa', 'đá', 'telex', 's'], ['đ', 'da', 'telex', 'Backspace'], ['lá', 'la', 'telex', 'Backspace'],
 ['las', 'lá', 'telex', 'Backspace'], ['tru', 'trường', 'telex', 'w'], ['trương', 'trường', 'vni', '2'],
 ['hoc', 'học.', 'telex', 'j'], ['học', 'học.', 'telex', '.'], ['hoc.', 'học.', 'telex', 'Backspace'],
 ['học.', 'học.', 'vni', ' '], ['', 'Đức', 'telex', 'd'], ['D', 'Đức', 'vni', '9'], ['d', 'Đức', 'vni', 'Backspace'],
 ['nắng', 'nắng?', 'vni', '?'], ['cơm', 'cơm.', 'telex', '.']
].forEach(function (c) { check('nextKey ' + c.join('|'), V.nextKey(c[0], c[1], c[2]).key, c[3]); });

check('shift for capital', V.nextKey('', 'Bé', 'telex').shift, true);
check('no shift', V.nextKey('B', 'Bé', 'telex').shift, false);
check('shift for ?', V.nextKey('gì', 'gì?', 'telex').shift, true);
check('telex keys', V.telexKeys('Đi học.'), 'Ddi hocj.');
check('IME off before punctuation', V.judge('hocj.', 'học.'), 'imeOff');

check('units', V.units('Trường').join(' '), 't r u ư o ơ dấu huyền n g');
// [box value, target, units that went wrong]
[['la', 'lá', 'dấu sắc'], ['lả', 'lá', 'dấu sắc'], ['lad', 'lá', 'dấu sắc'], ['ló', 'lá', 'a'], ['tru', 'trường', ''],
 ['truong', 'trường', 'ư ơ dấu huyền'], ['laa', 'la', '']
].forEach(function (c) { check('slip ' + c.join('|'), V.slipUnits(c[0], c[1]).join(' '), c[2]); });

// Streak: 'x' = practised, '.' = day off, last character = today.
var Report = require('../js/report.js');
[['', 0, false], ['x', 1, true], ['xxx', 3, true], ['xx.', 2, false], ['xx.x', 3, true], ['xx..', 2, false],
 ['xx...', 0, false], ['xx..x', 1, true], ['x.x.x', 3, true]
].forEach(function (c) {
  var p = { days: {} };
  c[0].split('').forEach(function (d, i) {
    if (d === 'x') p.days[Report.keyOf(Report.daysAgo(c[0].length - 1 - i))] = { ms: 60000 };
  });
  var s = Report.streak(p);
  check('streak ' + c[0], s.days + ' ' + s.today, c[1] + ' ' + c[2]);
});

console.log((count - fails) + '/' + count + ' passed');
process.exitCode = fails ? 1 : 0;
