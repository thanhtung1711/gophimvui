// Simulated input-box values, one per key press, for different IMEs.
// `steps` = value of the box after each event; `expect` = judge() of the last
// step. Every earlier step must not be 'wrong' unless `allowWrong` is set.
//
// Windows Unikey/EVKey (default "Unicode dựng sẵn"): when a key adds a mark,
// they send Backspace(s) then the new characters, so the box briefly shows a
// shorter value. macOS and Windows built-in Telex use composition: the value
// is replaced in one step.

var CASES = [
  { name: 'Mac Telex: mẹ (nhật ký thật)', target: 'mẹ',
    steps: ['m', 'me', 'mẹ'], expect: 'done' },
  { name: 'Mac VNI: bà (nhật ký thật)', target: 'bà',
    steps: ['b', 'ba', 'bà'], expect: 'done' },

  { name: 'Unikey Telex: bà (xoá rồi gõ lại)', target: 'bà',
    steps: ['b', 'ba', 'b', 'bà'], expect: 'done' },
  { name: 'Unikey Telex: trường (truowngf)', target: 'trường',
    steps: ['t', 'tr', 'tru', 'truo', 'tr', 'trươ', 'trươn', 'trương', 'tr', 'trường'],
    expect: 'done' },
  { name: 'Unikey VNI: người (nguoi72)', target: 'người',
    steps: ['n', 'ng', 'ngu', 'nguo', 'nguoi', 'ng', 'ngươi', 'ng', 'người'],
    expect: 'done' },
  { name: 'Unikey Telex: đi (ddi)', target: 'đi',
    steps: ['d', '', 'đ', 'đi'], expect: 'done' },
  { name: 'Unikey bảng mã Unicode tổ hợp: bà', target: 'bà',
    steps: ['b', 'ba', 'b', 'ba\u0300'], expect: 'done' },
  { name: 'Unikey Telex: quả (quar)', target: 'quả',
    steps: ['q', 'qu', 'qua', 'qu', 'quả'], expect: 'done' },
  { name: 'Unikey Telex: Việt Nam (Vieetj Nam)', target: 'Việt Nam',
    steps: ['V', 'Vi', 'Vie', 'Vi', 'Viê', 'Viêt', 'Vi', 'Việt', 'Việt ', 'Việt N',
      'Việt Na', 'Việt Nam'], expect: 'done' },
  { name: 'Windows Telex có sẵn (composition): chữ đẹp', target: 'chữ đẹp',
    steps: ['c', 'ch', 'chu', 'chư', 'chữ', 'chữ ', 'chữ d', 'chữ đ', 'chữ đe',
      'chữ đep', 'chữ đẹp'], expect: 'done' },

  { name: 'Quên bật bộ gõ (Telex): mej', target: 'mẹ',
    steps: ['m', 'me', 'mej'], expect: 'imeOff' },
  { name: 'Quên bật bộ gõ (VNI): ba2', target: 'bà',
    steps: ['b', 'ba', 'ba2'], expect: 'imeOff' },
  { name: 'Quên bật bộ gõ (Telex): ddi', target: 'đi',
    steps: ['d', 'dd'], expect: 'imeOff' },

  { name: 'Gõ sai chữ: co thay vì cá', target: 'cá',
    steps: ['c', 'co'], expect: 'wrong' },
  { name: 'Gõ sai rồi sửa: cá', target: 'cá',
    steps: ['c', 'co', 'c', 'ca', 'cá'], expect: 'done', allowWrong: true },
  { name: 'Sai dấu: bá thay vì bà', target: 'bà',
    steps: ['b', 'ba', 'b', 'bá'], expect: 'marks' },
  { name: 'Sai dấu rồi sửa (Telex baf sau bas)', target: 'bà',
    steps: ['b', 'ba', 'b', 'bá', 'b', 'bà'], expect: 'done' },
  { name: 'Chưa bỏ dấu: ba (chưa tính là sai)', target: 'bà',
    steps: ['b', 'ba'], expect: 'marks' }
];

if (typeof module !== 'undefined') module.exports = CASES;

// Input-method detection. Each event: [code of the real key pressed since
// the last input event ('' = none), box value after the input event].
// `expect` = first non-null detectScheme() result (null = never detected).
var SCHEME_CASES = [
  { name: 'Mac VNI: bà (nhật ký thật)',
    events: [['KeyB', 'b'], ['KeyA', 'ba'], ['Digit2', 'bà']], expect: 'vni' },
  { name: 'Mac Telex: mẹ (nhật ký thật)',
    events: [['KeyM', 'm'], ['KeyE', 'me'], ['KeyJ', 'mẹ']], expect: 'telex' },
  { name: 'Mac Telex: â bằng aa',
    events: [['KeyC', 'c'], ['KeyA', 'ca'], ['KeyA', 'câ']], expect: 'telex' },
  { name: 'Mac VNI: đi bằng d9',
    events: [['KeyD', 'd'], ['Digit9', 'đ'], ['KeyI', 'đi']], expect: 'vni' },
  { name: 'Chữ không dấu: chưa nhận ra',
    events: [['KeyB', 'b'], ['KeyA', 'ba']], expect: null },
  { name: 'Unikey nuốt phím f, gửi Backspace + "à": không đoán bừa',
    events: [['KeyB', 'b'], ['KeyA', 'ba'], ['Backspace', 'b'], ['', 'bà']], expect: null },
  { name: 'Unikey vẫn để lọt phím 2 trước khi sửa chữ',
    events: [['KeyB', 'b'], ['KeyA', 'ba'], ['Digit2', 'bà']], expect: 'vni' },
  { name: 'Quên bật bộ gõ: gõ ba2 không có dấu',
    events: [['KeyB', 'b'], ['KeyA', 'ba'], ['Digit2', 'ba2']], expect: null }
];

if (typeof module !== 'undefined') module.exports.SCHEME_CASES = SCHEME_CASES;
