// Vietnamese text helpers for grading typed words.
// Grading only looks at the input's current value, so it works the same for
// IMEs that use composition events (macOS, Windows built-in Telex) and for
// IMEs that send Backspace + new characters (Unikey, EVKey on Windows).

var VnText = (function () {
  // Remove tone marks and vowel modifiers: "trường" -> "truong", "đ" -> "d".
  function base(s) {
    return s.normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd').replace(/Đ/g, 'D');
  }

  // Key sequences (tone typed at the end of each word), used to spot a child
  // typing with the IME turned off.
  var TELEX = { 'â': 'aa', 'ê': 'ee', 'ô': 'oo', 'ă': 'aw', 'ơ': 'ow', 'ư': 'uw', 'đ': 'dd' };
  var VNI = { 'â': 'a6', 'ê': 'e6', 'ô': 'o6', 'ă': 'a8', 'ơ': 'o7', 'ư': 'u7', 'đ': 'd9' };
  var TONE_TELEX = { '\u0301': 's', '\u0300': 'f', '\u0309': 'r', '\u0303': 'x', '\u0323': 'j' };
  var TONE_VNI = { '\u0301': '1', '\u0300': '2', '\u0309': '3', '\u0303': '4', '\u0323': '5' };
  var PUNCT = /[.,!?;:]*$/;
  var TONES = /[\u0300\u0301\u0303\u0309\u0323]/;

  function rawKeys(text, letters, tones) {
    return text.split(' ').map(function (full) {
      var end = full.match(PUNCT)[0]; // the tone key comes before "." or ","
      var word = full.slice(0, full.length - end.length);
      var out = '', tone = '';
      for (var ch of word.normalize('NFC')) {
        var parts = ch.normalize('NFD');
        var t = parts.match(TONES);
        if (t) tone = tones[t[0]];
        var noTone = parts.replace(TONES, '').normalize('NFC');
        var lower = noTone.toLowerCase();
        var keys = letters[lower] || noTone;
        if (letters[lower] && noTone !== lower) keys = keys[0].toUpperCase() + keys.slice(1);
        out += keys;
      }
      return out + tone + end;
    }).join(' ');
  }

  function telexKeys(text) { return rawKeys(text, TELEX, TONE_TELEX); }
  function vniKeys(text) { return rawKeys(text, VNI, TONE_VNI); }

  // Judge what is in the input box against the target.
  //   'done'   - exactly the target
  //   'typing' - fine so far (may still be missing letters or marks)
  //   'marks'  - all letters right, marks not right yet (neutral while typing;
  //              counts as "sai dấu" only if the child moves on)
  //   'imeOff' - looks like Telex/VNI keys typed without the IME on
  //   'wrong'  - a wrong letter
  function judge(typed, target) {
    var t = typed.normalize('NFC');
    var g = target.normalize('NFC');
    if (t === g) return 'done';
    if (g.startsWith(t)) return 'typing';
    var bt = base(t), bg = base(g);
    if (bt === bg) return 'marks';
    if (bg.startsWith(bt)) return 'typing';
    if (telexKeys(g).startsWith(t) || vniKeys(g).startsWith(t)) return 'imeOff';
    return 'wrong';
  }

  var TONE_NAMES = { '\u0301': 'dấu sắc', '\u0300': 'dấu huyền', '\u0309': 'dấu hỏi',
    '\u0303': 'dấu ngã', '\u0323': 'dấu nặng' };

  function toneOf(s) { var m = s.normalize('NFD').match(TONES); return m ? m[0] : ''; }
  function dropTone(s) { return s.normalize('NFD').replace(TONES, '').normalize('NFC'); }

  // Next key to press for a single word (may end with punctuation), given the
  // box value. Returns { key, kind, name, shift }; kind:
  //   'letter' - a plain letter
  //   'mark'   - tone or modifier key (name: 'dấu sắc', 'chữ đ'...)
  //   'space'  - word finished
  //   'fix'    - wrong letter, key is 'Backspace'
  function nextKey(typed, target, scheme) {
    var t = typed.normalize('NFC'), g = target.normalize('NFC');
    if (t === g) return { key: ' ', kind: 'space' };
    if (!base(g).startsWith(base(t))) return { key: 'Backspace', kind: 'fix' };
    var letters = scheme === 'vni' ? VNI : TELEX, tones = scheme === 'vni' ? TONE_VNI : TONE_TELEX;
    var pt = dropTone(t), pg = dropTone(g);
    var bodyLen = pg.length - pg.match(PUNCT)[0].length;
    for (var i = 0; i < pg.length; i++) {
      var low = pg[i].toLowerCase();
      var keys = letters[low] || low;
      if (i >= pt.length) {
        if (i >= bodyLen && toneOf(t) !== toneOf(g)) break; // tone first, then punctuation
        return { key: keys[0], kind: 'letter', shift: low !== pg[i] || /[?!]/.test(low) };
      }
      if (pt[i] !== pg[i]) {
        // An unwanted modifier (e.g. "đ" for "d") cannot be fixed by a mark.
        if (!letters[low]) return { key: 'Backspace', kind: 'fix' };
        return { key: keys[1], kind: 'mark', name: 'chữ ' + pg[i] };
      }
    }
    var tone = toneOf(g);
    // IMEs cannot add a mark once punctuation has ended the word.
    if (!tone || pt.length > bodyLen) return { key: 'Backspace', kind: 'fix' };
    return { key: tones[tone], kind: 'mark', name: TONE_NAMES[tone] };
  }

  // What a child has to know to type a word: its letters ('m'), letters with
  // a hat, horn or bar ('ê', 'đ') and tones ('dấu hỏi').
  function units(word) {
    var out = [];
    word.normalize('NFC').toLowerCase().split('').forEach(function (ch) {
      var b = base(ch), plain = dropTone(ch), tone = toneOf(ch);
      if (b !== ' ') out.push(b);
      if (plain !== b) out.push(plain);
      if (tone) out.push(TONE_NAMES[tone]);
    });
    return out;
  }

  // Which units went wrong when the box shows `typed` instead of `target`.
  function slipUnits(typed, target) {
    var t = typed.normalize('NFC').toLowerCase(), g = target.normalize('NFC').toLowerCase();
    var bt = base(t), bg = base(g), out = [];
    for (var i = 0; i < bt.length && i < bg.length; i++) if (bt[i] !== bg[i]) return [bg[i]];
    if (bt.length < bg.length) return out; // only unfinished
    var pt = dropTone(t), pg = dropTone(g);
    for (i = 0; i < pg.length; i++) {
      if (pt[i] === pg[i]) continue;
      out.push(pg[i]);
    }
    var tone = toneOf(g);
    if (tone && toneOf(t) !== tone) out.push(TONE_NAMES[tone]);
    return out;
  }

  // Number of marks in a string (tones, â ê ô ă ơ ư, đ).
  function countMarks(s) {
    var m = s.normalize('NFD').match(/[\u0300-\u036f]/g);
    var d = s.match(/[đĐ]/g);
    return (m ? m.length : 0) + (d ? d.length : 0);
  }

  // Guess the child's input method from one input event.
  //   prev, next: box value before / after the input event
  //   code: event.code of the real key pressed since the previous input
  //         event ('' if none). The caller must reset it after each input
  //         event, so keys sent by Unikey (Backspace, code '' characters)
  //         never get credited with a mark.
  // Telex adds marks with letter keys (s f r x j w, aa, dd), VNI with digits.
  // Returns 'telex', 'vni' or null (cannot tell from this event).
  function detectScheme(prev, next, code) {
    if (countMarks(next) <= countMarks(prev)) return null;
    if (/^Digit[0-9]$/.test(code)) return 'vni';
    if (/^Key[A-Z]$/.test(code)) return 'telex';
    return null;
  }

  return { base: base, judge: judge, telexKeys: telexKeys, vniKeys: vniKeys,
    countMarks: countMarks, detectScheme: detectScheme, nextKey: nextKey,
    units: units, slipUnits: slipUnits };
})();

if (typeof module !== 'undefined') module.exports = VnText;
