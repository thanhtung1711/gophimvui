// ENGINE: typing practice. Virtual keyboard coloured by finger, finger hints,
// key-by-key checking, accuracy and stars.
// Stage-1 lessons are graded per key press (event.key / event.code), without
// a text box, so a Vietnamese IME that is turned on does not change letters.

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

  var el = {};   // DOM nodes of the practice screen
  var st = null; // state of the running lesson
  var cb = {};   // callbacks: onFinish(result), onSound(name)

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
        if (!info.ch || activeChars.indexOf(info.ch) < 0) d.classList.add('dim');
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
    var before = {};
    el.words.querySelectorAll('[data-i]').forEach(function (n) {
      before[n.dataset.i] = n.getBoundingClientRect();
    });
    var html = '';
    var from = Math.max(0, st.i - 2), to = Math.min(st.items.length, st.i + 5);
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
    el.bar.style.width = (100 * st.i / st.items.length) + '%';
    renderChars();
  }

  // Letters of the current item: typed = green, next = underlined.
  function renderChars() {
    var cur = el.words.querySelector('.cur');
    if (!cur) return;
    cur.querySelectorAll('span').forEach(function (sp, c) {
      sp.className = c < st.pos ? 'typed' : (c === st.pos ? 'next' : '');
    });
  }

  // Next key on the virtual keyboard, finger to use, hint line.
  function renderHint() {
    var ch = st.started ? nextChar() : ' ';
    var info = ch != null ? BY_CHAR[ch] : null;
    var code = info ? info.code : '';
    if (code === el.lastCode) return;
    el.lastCode = code;
    el.kb.querySelectorAll('.next').forEach(function (k) { k.classList.remove('next'); });
    el.hands.querySelectorAll('.use').forEach(function (f) { f.classList.remove('use'); });
    if (!info) return;
    var k = keyEl(info.code);
    if (k) k.classList.add('next');
    el.hands.querySelectorAll('[data-finger="' + info.finger + '"]').forEach(function (f) { f.classList.add('use'); });
    el.hint.innerHTML = st.started
      ? 'Gõ <kbd>' + esc(info.label || 'phím cách') + '</kbd> bằng <b>' + FINGER_NAMES[info.finger] + '</b>'
      : '';
  }

  function esc(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  }

  function onKeyDown(e) {
    if (!st || e.ctrlKey || e.metaKey || e.altKey) return;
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
      }
      return;
    }
    if (ch == null || ch === ' ' && nextChar() !== ' ') {
      if (ch === ' ') flashKey('Space', false);
      return;
    }

    if (!st.t0) st.t0 = Date.now();
    var want = nextChar();
    if (ch === want) {
      st.correct++;
      st.pos++;
      flashKey(e.code, true);
      var typed = el.words.querySelectorAll('.cur span')[st.pos - 1];
      if (st.pos >= st.items[st.i].length) {
        st.i++;
        st.pos = 0;
        cb.onSound(st.i >= st.items.length ? null : 'item');
        if (st.i >= st.items.length) return finish();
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
      cb.onSound('bad');
      flashKey(e.code, false);
      anim(el.words.querySelector('.cur'), [{ transform: 'translateX(0)' }, { transform: 'translateX(-10px)' },
        { transform: 'translateX(8px)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(0)' }],
        { duration: 360, easing: 'ease-in-out' });
    }
  }

  function hideIntro() {
    if (REDUCED) { el.intro.hidden = true; return; }
    el.intro.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-16px) scale(.96)' }],
      { duration: 220, easing: 'ease-in' }).onfinish = function () { el.intro.hidden = true; };
  }

  function starsFor(acc) {
    if (acc >= 97) return 3;
    if (acc >= 90) return 2;
    if (acc >= 80) return 1;
    return 0;
  }

  function finish() {
    var total = st.correct + st.wrong;
    var acc = total ? Math.round(100 * st.correct / total) : 100;
    var minutes = Math.max((Date.now() - st.t0) / 60000, 1 / 60);
    var missed = Object.keys(st.errors)
      .sort(function (a, b) { return st.errors[b] - st.errors[a]; })
      .slice(0, 3);
    var result = {
      lesson: st.lesson, accuracy: acc, stars: starsFor(acc),
      correct: st.correct, total: total, items: st.items.length,
      perMinute: Math.round(st.correct / minutes), missed: missed
    };
    stop();
    cb.onFinish(result);
  }

  function start(lesson, callbacks) {
    cb = callbacks;
    el = {
      kb: $('kb'), hands: $('hands'), words: $('words'), hint: $('hint'),
      bar: $('practice-bar'), intro: $('intro'), introText: $('intro-text')
    };
    var items = lesson.text.split(/\s+/).filter(Boolean);
    var chars = [' '];
    items.join('').split('').forEach(function (c) { if (chars.indexOf(c) < 0) chars.push(c); });

    st = { lesson: lesson, items: items, i: 0, pos: 0, correct: 0, wrong: 0, errors: {}, t0: 0, started: false };
    buildKeyboard(chars);
    buildHands();
    el.introText.textContent = lesson.intro;
    el.intro.hidden = false;
    el.hint.innerHTML = '';
    el.words.innerHTML = '';
    renderWords();
    renderHint();
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);
  }

  function stop() {
    document.removeEventListener('keydown', onKeyDown);
    document.removeEventListener('keyup', onKeyUp);
    st = null;
  }

  return { start: start, stop: stop };
})();
