// ENGINE: typing practice. Virtual keyboard coloured by finger, finger hints,
// key-by-key checking, accuracy and stars.
// Plain lessons are graded per key press (event.key / event.code), without
// a text box, so a Vietnamese IME that is turned on does not change letters.
// Lessons with `ime: true` read a hidden text box filled by the computer's
// IME and grade its value with VnText.judge; space ends each word (it also
// makes every IME, Unikey included, start a fresh word).

var Typing = (function () {
  // [label, event.code, char typed, finger, width in keys]
  var ROWS = [
    [['`', 'Backquote', '`', 'lp'], ['1', 'Digit1', '1', 'lp'], ['2', 'Digit2', '2', 'lr'], ['3', 'Digit3', '3', 'lm'],
     ['4', 'Digit4', '4', 'li'], ['5', 'Digit5', '5', 'li'], ['6', 'Digit6', '6', 'ri'], ['7', 'Digit7', '7', 'ri'],
     ['8', 'Digit8', '8', 'rm'], ['9', 'Digit9', '9', 'rr'], ['0', 'Digit0', '0', 'rp'], ['-', 'Minus', '-', 'rp'],
     ['=', 'Equal', '=', 'rp'], ['⌫', 'Backspace', '', 'rp', 1.6]],
    [['Tab', 'Tab', '', 'lp', 1.6], ['q', 'KeyQ', 'q', 'lp'], ['w', 'KeyW', 'w', 'lr'], ['e', 'KeyE', 'e', 'lm'],
     ['r', 'KeyR', 'r', 'li'], ['t', 'KeyT', 't', 'li'], ['y', 'KeyY', 'y', 'ri'], ['u', 'KeyU', 'u', 'ri'],
     ['i', 'KeyI', 'i', 'rm'], ['o', 'KeyO', 'o', 'rr'], ['p', 'KeyP', 'p', 'rp'], ['[', 'BracketLeft', '[', 'rp'],
     [']', 'BracketRight', ']', 'rp'], ['\\', 'Backslash', '\\', 'rp']],
    [['Caps', 'CapsLock', '', 'lp', 1.9], ['a', 'KeyA', 'a', 'lp'], ['s', 'KeyS', 's', 'lr'], ['d', 'KeyD', 'd', 'lm'],
     ['f', 'KeyF', 'f', 'li'], ['g', 'KeyG', 'g', 'li'], ['h', 'KeyH', 'h', 'ri'], ['j', 'KeyJ', 'j', 'ri'],
     ['k', 'KeyK', 'k', 'rm'], ['l', 'KeyL', 'l', 'rr'], [';', 'Semicolon', ';', 'rp'], ["'", 'Quote', "'", 'rp'],
     ['Enter', 'Enter', '', 'rp', 1.8]],
    [['Shift', 'ShiftLeft', '', 'lp', 2.4], ['z', 'KeyZ', 'z', 'lp'], ['x', 'KeyX', 'x', 'lr'], ['c', 'KeyC', 'c', 'lm'],
     ['v', 'KeyV', 'v', 'li'], ['b', 'KeyB', 'b', 'li'], ['n', 'KeyN', 'n', 'ri'], ['m', 'KeyM', 'm', 'ri'],
     [',', 'Comma', ',', 'rm'], ['.', 'Period', '.', 'rr'], ['/', 'Slash', '/', 'rp'], ['Shift', 'ShiftRight', '', 'rp', 2.4]],
    [['', 'Space', ' ', 'th', 7.2]]
  ];

  var FINGER_NAMES = {
    lp: 'ngón út trái', lr: 'ngón áp út trái', lm: 'ngón giữa trái', li: 'ngón trỏ trái',
    ri: 'ngón trỏ phải', rm: 'ngón giữa phải', rr: 'ngón áp út phải', rp: 'ngón út phải', th: 'ngón cái'
  };
  var HAND_ORDER = [['lp', 'p'], ['lr', 'r'], ['lm', 'm'], ['li', 'i'], ['th', 't'],
    ['th', 't'], ['ri', 'i'], ['rm', 'm'], ['rr', 'r'], ['rp', 'p']];

  var BY_CHAR = {}, BY_CODE = {};
  ROWS.forEach(function (row) {
    row.forEach(function (k) {
      var info = { label: k[0], code: k[1], ch: k[2], finger: k[3], w: k[4] };
      BY_CODE[info.code] = info;
      if (info.ch) BY_CHAR[info.ch] = info;
    });
  });

  // Characters typed with Shift that are not capital letters.
  var SHIFTED = { '?': '/', '!': '1' };

  var el = {};   // DOM nodes of the practice screen
  var st = null; // state of the running lesson
  var cb = {};   // callbacks: onFinish(result), onSound(name), onScheme(name)

  function $(id) { return document.getElementById(id); }

  function buildKeyboard(activeChars) {
    var kb = el.kb;
    kb.innerHTML = '';
    ROWS.forEach(function (row) {
      var r = document.createElement('div');
      r.className = 'kb-row';
      if (row.length === 1) r.style.justifyContent = 'center';
      row.forEach(function (k) {
        var info = BY_CODE[k[1]];
        var d = document.createElement('div');
        d.className = 'key f-' + info.finger;
        if (activeChars.indexOf(info.ch || info.label) < 0) d.classList.add('dim');
        if (info.code === 'KeyF' || info.code === 'KeyJ') d.classList.add('bump');
        if (info.w) {
          d.style.width = 'calc(var(--k) * ' + info.w + ' + var(--g) * ' + (info.w - 1) + ')';
          d.classList.add('wide');
        }
        d.textContent = info.label;
        d.dataset.code = info.code;
        r.appendChild(d);
      });
      kb.appendChild(r);
    });
  }

  function buildHands() {
    var html = '<div class="hand">';
    HAND_ORDER.forEach(function (f, i) {
      if (i === 5) html += '</div><div class="hand">';
      html += '<div class="finger ' + f[1] + ' f-' + f[0] + '" data-finger="' + f[0] + '"></div>';
    });
    el.hands.innerHTML = html + '</div>';
  }

  function keyEl(code) { return el.kb.querySelector('[data-code="' + code + '"]'); }

  function flashKey(code, ok) {
    var k = keyEl(code);
    if (!k) return;
    if (ok) {
      anim(k, [{ boxShadow: '0 4px 0 rgba(0,0,0,.25), 0 0 0 7px rgba(60,207,110,.85)' },
        { boxShadow: '0 4px 0 rgba(0,0,0,.25), 0 0 0 14px rgba(60,207,110,0)' }],
        { duration: 380, easing: 'ease-out' });
    } else {
      var bg = getComputedStyle(k).backgroundColor;
      anim(k, [{ backgroundColor: '#ff5c5c', transform: 'translateX(0)' },
        { transform: 'translateX(-4px)', offset: 0.2 }, { transform: 'translateX(4px)', offset: 0.45 },
        { backgroundColor: '#ff8a8a', transform: 'translateX(0)', offset: 0.7 },
        { backgroundColor: bg, transform: 'translateX(0)' }],
        { duration: 480, easing: 'ease-out' });
    }
  }

  // Real key held down -> virtual key pressed in, released -> springs back.
  function onKeyUp(e) {
    var k = el.kb && keyEl(e.code);
    if (k) k.classList.remove('down');
  }

  // Char the child meant, from a key event. event.key gives the character;
  // event.code is the fallback when an IME hides it ('Process').
  function charOf(e) {
    if (e.key && e.key.length === 1) return e.key.toLowerCase();
    var info = BY_CODE[e.code];
    return info && info.ch ? info.ch : null;
  }

  function nextChar() {
    var item = st.items[st.i];
    return item ? item[st.pos] : null;
  }

  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EASE = 'cubic-bezier(.22,.8,.3,1)';

  function anim(node, frames, opts) {
    if (!REDUCED && node && node.animate) node.animate(frames, opts);
  }

  // Words strip: a few done items, the current one big, a few upcoming ones.
  // Rebuilt only when an item is finished; items then glide to their new
  // place (FLIP: measure before, rebuild, animate from the old position).
  function renderWords() {
    while (st.draw && st.items.length < st.i + 8) st.items.push(st.draw());
    var before = {};
    el.words.querySelectorAll('[data-i]').forEach(function (n) {
      before[n.dataset.i] = n.getBoundingClientRect();
    });
    var html = '';
    var from = Math.max(0, st.i - 2), to = Math.min(st.items.length, st.i + 5);
    if (st.lineOf) { // sentences: show the whole current line
      from = st.lineOf.indexOf(st.lineOf[st.i]);
      to = st.lineOf.lastIndexOf(st.lineOf[st.i]) + 1;
    }
    for (var n = from; n < to; n++) {
      var item = st.items[n];
      var cls = n < st.i ? 'w ok' : (n === st.i ? 'w cur' : 'w');
      html += '<span class="' + cls + '" data-i="' + n + '">';
      for (var c = 0; c < item.length; c++) html += '<span>' + esc(item[c]) + '</span>';
      html += '</span>';
    }
    el.words.innerHTML = html;
    el.words.querySelectorAll('[data-i]').forEach(function (node) {
      var r0 = before[node.dataset.i], r1 = node.getBoundingClientRect();
      if (r0) {
        var dx = (r0.left + r0.width / 2) - (r1.left + r1.width / 2);
        var sc = r0.height / r1.height;
        anim(node, [{ transform: 'translateX(' + dx + 'px) scale(' + sc + ')' }, { transform: 'none' }],
          { duration: 320, easing: EASE });
      } else {
        anim(node, [{ opacity: 0, transform: 'translateX(40px)' }, { opacity: 1, transform: 'none' }],
          { duration: 320, easing: EASE });
      }
    });
    if (!st.limit) el.bar.style.width = (100 * st.i / st.items.length) + '%';
    renderChars();
  }

  // Letters of the current item: typed = green, next = underlined.
  function renderChars() {
    var cur = el.words.querySelector('.cur');
    if (!cur) return;
    cur.querySelectorAll('span').forEach(function (sp, c) {
      sp.className = st.ime ? imeCharClass(c) : (c < st.pos ? 'typed' : (c === st.pos ? 'next' : ''));
    });
  }

  // Highlight the next key(s) and finger(s).
  function pointAt(infos) {
    el.kb.querySelectorAll('.next').forEach(function (k) { k.classList.remove('next'); });
    el.hands.querySelectorAll('.use').forEach(function (f) { f.classList.remove('use'); });
    infos.forEach(function (info) {
      var k = keyEl(info.code);
      if (k) k.classList.add('next');
      el.hands.querySelectorAll('[data-finger="' + info.finger + '"]').forEach(function (f) { f.classList.add('use'); });
    });
  }

  // Next key on the virtual keyboard, finger to use, hint line.
  function renderHint() {
    if (st.ime && st.started) return renderImeHint();
    var ch = st.started ? nextChar() : ' ';
    var info = ch != null ? BY_CHAR[ch] : null;
    var code = info ? info.code : '';
    if (code === el.lastCode) return;
    el.lastCode = code;
    pointAt(info ? [info] : []);
    if (!info) return;
    el.hint.innerHTML = st.started
      ? 'Gõ <kbd>' + esc(info.label || 'phím cách') + '</kbd> bằng <b>' + FINGER_NAMES[info.finger] + '</b>'
      : '';
  }

  function esc(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  }

  // ---------- lessons typed through the IME ----------

  // Wrong-looking values must last this long before the child is told: some
  // IMEs show a raw key for a moment before replacing it.
  var SETTLE_MS = 130;

  function imeCharClass(c) {
    var want = st.items[st.i], got = st.value;
    var good = 0; // letters right so far; a wrong letter stays the "next" one
    while (good < got.length && good < want.length && VnText.base(got[good]) === VnText.base(want[good])) good++;
    if (c < good) return got[c] === want[c] ? 'typed' : 'nomark';
    return c === good ? 'next' : '';
  }

  function renderEcho(msg) {
    el.echo.classList.toggle('msg', !!msg);
    if (msg) el.echo.innerHTML = msg;
    else el.echo.textContent = st.value;
  }

  function kbd(info) { return '<kbd>' + esc(info.label || 'phím cách') + '</kbd>'; }

  function renderImeHint() {
    var word = st.items[st.i];
    // Input method not known yet: point at both the Telex and the VNI key.
    var steps = (st.scheme ? [st.scheme] : ['telex', 'vni']).map(function (s) {
      return VnText.nextKey(st.value, word, s);
    });
    var infos = [];
    steps.forEach(function (s) {
      var info = BY_CHAR[SHIFTED[s.key] || s.key] || BY_CODE[s.key];
      if (infos.indexOf(info) < 0) infos.push(info);
    });
    // Shift is held by the other hand.
    var shift = steps[0].shift ? BY_CODE[infos[0].finger[0] === 'l' ? 'ShiftRight' : 'ShiftLeft'] : null;
    pointAt(shift ? infos.concat(shift) : infos);
    var kind = steps[0].kind;
    if (kind === 'space') el.hint.innerHTML = 'Đúng rồi! Bấm ' + kbd(infos[0]);
    else if (kind === 'fix') el.hint.innerHTML = 'Bấm ' + kbd(infos[0]) + ' để xoá rồi gõ lại nhé';
    else if (shift) {
      el.hint.innerHTML = 'Giữ ' + kbd(shift) + ' bằng <b>' + FINGER_NAMES[shift.finger] + '</b>, rồi gõ ' + kbd(infos[0]);
    } else if (kind === 'letter') {
      el.hint.innerHTML = 'Gõ ' + kbd(infos[0]) + ' bằng <b>' + FINGER_NAMES[infos[0].finger] + '</b>';
    } else {
      var name = steps[0].name;
      el.hint.innerHTML = '<b>' + name[0].toUpperCase() + name.slice(1) + '</b>: gõ ' + infos.map(kbd).join(' hoặc ') +
        (infos.length === 1 ? ' bằng <b>' + FINGER_NAMES[infos[0].finger] + '</b>' : '');
    }
  }

  function shakeWord() {
    anim(el.words.querySelector('.cur'), [{ transform: 'translateX(0)' }, { transform: 'translateX(-10px)' },
      { transform: 'translateX(8px)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(0)' }],
      { duration: 360, easing: 'ease-in-out' });
  }

  // Practice time counts pauses only up to IDLE_MS (the child may have left).
  var IDLE_MS = 10000;
  function touch() {
    var now = Date.now();
    if (!st.t0) st.t0 = now;
    else st.active += Math.min(now - st.last, IDLE_MS);
    st.last = now;
  }

  // One mistake per slip: not counted again until the value is good again.
  function countMistake(raw) {
    if (st.slip) return;
    st.slip = true;
    st.wrong++;
    var word = st.items[st.i];
    st.errors[word] = (st.errors[word] || 0) + 1;
    tally(st.slips, VnText.slipUnits(raw, word));
  }

  function tally(counts, units) {
    units.forEach(function (u) { counts[u] = (counts[u] || 0) + 1; });
  }

  function imeOffMsg() {
    var other = /[0-9]/.test(st.value) ? 'phím chữ' : 'phím số';
    return 'Dấu chưa hiện ra. Xoá đi rồi thử bỏ dấu bằng ' + other + ', hoặc nhờ bố mẹ bật bộ gõ tiếng Việt nhé!';
  }

  // Message when only the case is wrong ('' otherwise).
  function caseMsg(raw, word) {
    if (VnText.judge(raw.toLowerCase(), word.toLowerCase()) === 'wrong') return '';
    for (var i = 0; i < raw.length; i++) {
      if (VnText.base(raw[i]) !== VnText.base(word[i])) {
        return word[i] !== word[i].toLowerCase() ? 'Chữ này viết hoa, nhớ giữ phím Shift nhé!'
          : 'Chữ này viết thường, thả Shift hoặc tắt Caps Lock nhé!';
      }
    }
    return '';
  }

  function clearBox() {
    el.box.value = '';
    st.value = '';
    st.code = '';
  }

  function onInput(e) {
    if (!st || !st.started) return;
    var raw = el.box.value.normalize('NFC');
    if (!st.caps) raw = raw.toLowerCase(); // Caps Lock does not matter here
    var cut = raw.search(/\s/);
    if (cut >= 0) {
      // Clearing the box in the middle of a composition confuses the IME;
      // compositionend calls this function again.
      if (!e.isComposing) endWord(raw.slice(0, cut));
      return;
    }
    if (raw === st.value) return;

    var scheme = VnText.detectScheme(st.value, raw, st.code);
    if (scheme && scheme !== st.scheme) {
      st.scheme = scheme;
      cb.onScheme(scheme);
    }
    var code = st.code, grew = raw.length >= st.value.length;
    st.code = '';
    st.value = raw;
    touch();
    clearTimeout(st.timer);
    renderEcho();
    renderChars();

    var state = VnText.judge(raw, st.items[st.i]);
    if (state === 'wrong' || state === 'imeOff') {
      st.timer = setTimeout(function () {
        if (state === 'wrong') {
          countMistake(raw);
          renderEcho(caseMsg(raw, st.items[st.i]));
        }
        else renderEcho(imeOffMsg());
        if (grew) { cb.onSound('bad'); flashKey(code, false); shakeWord(); }
        renderHint();
      }, SETTLE_MS);
      return;
    }
    st.slip = false;
    if (grew) { cb.onSound('good'); flashKey(code, true); }
    renderHint();
  }

  // Space pressed: grade the word.
  function endWord(raw) {
    clearTimeout(st.timer);
    var word = st.items[st.i];
    st.value = raw;
    if (!raw) { clearBox(); return; }
    var state = VnText.judge(raw, word);
    if (state === 'done') {
      st.correct += (st.scheme === 'vni' ? VnText.vniKeys(word) : VnText.telexKeys(word)).length;
      tally(st.used, VnText.units(word));
      st.slip = false;
      st.i++;
      clearBox();
      renderEcho();
      if (lessonOver()) return finish();
      cb.onSound('item');
      renderWords();
    } else {
      var msg;
      if (state === 'imeOff') msg = imeOffMsg();
      else {
        countMistake(raw);
        msg = (state === 'marks' ? 'Chưa đúng dấu rồi' : state === 'typing' ? 'Còn thiếu chữ rồi' : 'Nhầm chữ rồi') +
          ', mình gõ lại nhé!';
      }
      st.slip = false;
      clearBox();
      renderEcho(msg);
      renderChars();
      cb.onSound('bad');
      shakeWord();
    }
    renderHint();
  }

  // Keep the hidden box focused while practising.
  function focusBox() {
    if (st && st.ime && st.started) el.box.focus({ preventScroll: true });
  }
  function onBoxBlur() { setTimeout(focusBox, 0); }

  function onKeyDown(e) {
    if (!st || e.ctrlKey || e.metaKey || e.altKey) return;
    if (st.ime && st.started) {
      // The box receives the text; here only note which real key was used.
      if (e.repeat && e.code !== 'Backspace' || e.key === 'Tab' || e.key === 'Enter') { e.preventDefault(); return; }
      if (e.code && e.key !== 'Shift') st.code = e.code;
      var held = keyEl(e.code);
      if (held) held.classList.add('down');
      focusBox();
      return;
    }
    var info = BY_CODE[e.code];
    var ch = charOf(e);
    if (info) e.preventDefault(); // no page scroll / quick find while typing
    if (e.repeat) return;
    var pressed = keyEl(e.code);
    if (pressed) pressed.classList.add('down');

    if (!st.started) {
      if (ch === ' ') {
        st.started = true;
        hideIntro();
        cb.onSound('item');
        renderHint();
        focusBox();
      }
      return;
    }
    if (ch == null || ch === ' ' && nextChar() !== ' ') {
      if (ch === ' ') flashKey('Space', false);
      return;
    }

    touch();
    var want = nextChar();
    if (ch === want) {
      st.correct++;
      tally(st.used, [ch]);
      st.pos++;
      flashKey(e.code, true);
      var typed = el.words.querySelectorAll('.cur span')[st.pos - 1];
      if (st.pos >= st.items[st.i].length) {
        st.i++;
        st.pos = 0;
        if (lessonOver()) return finish();
        cb.onSound('item');
        renderWords();
      } else {
        cb.onSound('good');
        renderChars();
        anim(typed, [{ transform: 'translateY(0) scale(1)' }, { transform: 'translateY(-18%) scale(1.25)', offset: 0.4 },
          { transform: 'translateY(0) scale(1)' }], { duration: 260, easing: 'ease-out' });
      }
      renderHint();
    } else {
      st.wrong++;
      st.errors[want] = (st.errors[want] || 0) + 1;
      tally(st.slips, [want]);
      cb.onSound('bad');
      flashKey(e.code, false);
      shakeWord();
    }
  }

  function hideIntro() {
    if (REDUCED) { el.intro.hidden = true; return; }
    el.intro.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-16px) scale(.96)' }],
      { duration: 220, easing: 'ease-in' }).onfinish = function () { el.intro.hidden = true; };
  }

  // Free practice: clock starts with the first key. When time is up the child
  // may finish the current word (but not forever).
  var GRACE_MS = 10000;
  function onTick() {
    var used = st.t0 ? Date.now() - st.t0 : 0;
    var left = Math.max(0, Math.ceil((st.limit - used) / 1000));
    el.clock.textContent = '⏱️ ' + Math.floor(left / 60) + ':' + ('0' + left % 60).slice(-2);
    el.bar.style.width = Math.min(100, 100 * used / st.limit) + '%';
    if (used >= st.limit + GRACE_MS) finish();
  }
  function lessonOver() {
    return st.limit ? Date.now() - st.t0 >= st.limit : st.i >= st.items.length;
  }

  function starsFor(acc) {
    if (acc >= 97) return 3;
    if (acc >= 90) return 2;
    if (acc >= 80) return 1;
    return 0;
  }

  // What was practised, for the weak keys and the parents' corner.
  function practised() {
    return { ms: st.active, right: st.correct, wrong: st.wrong,
      slips: st.slips, used: st.used }; // letters and marks (VnText.units) mistyped / typed right
  }

  function finish() {
    var total = st.correct + st.wrong;
    var acc = total ? Math.round(100 * st.correct / total) : 0;
    var minutes = Math.max((Date.now() - st.t0) / 60000, 1 / 60);
    var missed = Object.keys(st.errors)
      .sort(function (a, b) { return st.errors[b] - st.errors[a]; })
      .slice(0, 3);
    var result = {
      lesson: st.lesson, accuracy: acc, stars: starsFor(acc),
      correct: st.correct, total: total, items: st.i,
      perMinute: Math.round(st.correct / minutes), missed: missed, practised: practised()
    };
    stop();
    cb.onFinish(result);
  }

  function start(lesson, scheme, callbacks) {
    stop();
    cb = callbacks;
    el = {
      kb: $('kb'), hands: $('hands'), words: $('words'), hint: $('hint'),
      bar: $('practice-bar'), intro: $('intro'), introText: $('intro-text'), clock: $('practice-clock'),
      introIme: $('intro-ime'), echo: $('echo'), box: $('ime-box')
    };
    var text = (lesson.lines ? lesson.lines.join(' ') : lesson.text).normalize('NFC');
    // draw (free practice): function giving the next word; text is then the whole pool.
    var items = lesson.draw ? [] : text.split(/\s+/).filter(Boolean);
    var pool = text.split(/\s+/).join(' ');
    var lineOf = null; // line number of each item
    if (lesson.lines) {
      lineOf = [];
      lesson.lines.forEach(function (line, n) { line.split(' ').forEach(function () { lineOf.push(n); }); });
    }
    var caps = text !== text.toLowerCase();
    var chars = [' '];
    var keys = pool.replace(/ /g, '');
    if (lesson.ime) {
      keys = (scheme === 'vni' ? '' : VnText.telexKeys(pool)) +
        (scheme === 'telex' ? '' : VnText.vniKeys(pool));
    }
    if (caps || /[?!]/.test(keys)) chars.push('Shift');
    keys.toLowerCase().replace(/[?!]/g, function (c) { return SHIFTED[c]; }).split('').forEach(function (c) { if (chars.indexOf(c) < 0) chars.push(c); });

    st = { lesson: lesson, draw: lesson.draw, limit: (lesson.minutes || 0) * 60000, tick: 0, items: items, lineOf: lineOf, caps: caps, i: 0, pos: 0, correct: 0, wrong: 0, errors: {}, slips: {}, used: {}, t0: 0, last: 0, active: 0, started: false,
      // IME lessons: box value, real key since the last input event, mistake already counted
      ime: !!lesson.ime, scheme: scheme, value: '', code: '', slip: false, timer: 0 };
    buildKeyboard(chars);
    buildHands();
    el.introText.textContent = lesson.intro;
    el.introIme.hidden = !st.ime;
    el.intro.hidden = false;
    el.clock.hidden = !st.limit;
    if (st.limit) { st.tick = setInterval(onTick, 250); onTick(); }
    el.lastCode = null;
    el.echo.hidden = !st.ime;
    el.box.hidden = !st.ime;
    clearBox();
    renderEcho();
    el.hint.innerHTML = '';
    el.words.innerHTML = '';
    renderWords();
    renderHint();
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);
    if (st.ime) {
      el.box.addEventListener('input', onInput);
      el.box.addEventListener('compositionend', onInput);
      el.box.addEventListener('blur', onBoxBlur);
      window.addEventListener('focus', focusBox);
    }
  }

  // Returns what was practised if a lesson was still running, else null.
  function stop() {
    var left = st && st.t0 ? practised() : null;
    document.removeEventListener('keydown', onKeyDown);
    document.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('focus', focusBox);
    if (st) { clearTimeout(st.timer); clearInterval(st.tick); }
    st = null;
    if (el.box) {
      el.box.removeEventListener('input', onInput);
      el.box.removeEventListener('compositionend', onInput);
      el.box.removeEventListener('blur', onBoxBlur);
      el.box.blur();
    }
    return left;
  }

  // For other games: key label and finger of a character, character of a key.
  function keyInfo(ch) {
    var info = BY_CHAR[ch] || BY_CODE[ch];
    return { label: info.label, fingerName: FINGER_NAMES[info.finger] };
  }
  function charAt(code) { return BY_CODE[code] ? BY_CODE[code].ch : ''; }

  return { start: start, stop: stop, keyInfo: keyInfo, charAt: charAt };
})();
