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
 ['las', 'lá', 'telex', 'Backspace'], ['tru', 'trường', 'telex', 'w'], ['trương', 'trường', 'vni', '2']
].forEach(function (c) { check('nextKey ' + c.join('|'), V.nextKey(c[0], c[1], c[2]).key, c[3]); });

console.log((count - fails) + '/' + count + ' passed');
process.exitCode = fails ? 1 : 0;
