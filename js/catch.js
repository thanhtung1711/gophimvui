// ENGINE: "catch the fruit" typing game, the treat at the end of a stage.
// Fruit with letters or words fall; typing one right catches it. Nobody loses:
// a fruit that lands is just gone, and the speed follows the child.
// Key mode: one key press per fruit. IME mode: words typed through the
// computer's IME into a hidden box, space ends each word (as in Typing).
// A fruit may hold a pair ("bạn bè"): its words are typed one after the other.

var Catch = (function () {
  var FRUITS = ['🍎', '🍊', '🍋', '🍇', '🍓', '🍑', '🍐', '🥭'];
  // Seconds a fruit takes to fall: at the start, fastest, slowest.
  var PACE = { key: [9, 3.5, 13], ime: [15, 7, 22], pair: [22, 11, 30] };
  var LANES = { key: 6, ime: 6, pair: 4 }; // pairs are wide
  var HOLD_MS = 4000; // a fruit being typed waits this long above the ground
  var SETTLE_MS = 130; // same idea as in Typing: ignore IME flicker

  var el = {}, cb = {}, st = null;

  function $(id) { return document.getElementById(id); }
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  // ---------- fruit ----------
  function spawn() {
    var count = LANES[st.kind];
    var used = st.fruit.map(function (f) { return f.lane; });
    var shown = st.fruit.map(function (f) { return f.word; }).concat(st.lastWord);
    var words = st.words.filter(function (w) { return shown.indexOf(w) < 0 && !st.fruit.some(function (f) { return f.parts[0] === w.split(' ')[0]; }); });
    var lanes = [];
    for (var i = 0; i < count; i++) if (used.indexOf(i) < 0 && i !== st.lastLane) lanes.push(i);
    if (!words.length || !lanes.length) return;
    var f = { word: pick(words), lane: pick(lanes), y: 0, part: 0 };
    f.parts = f.word.split(' ');
    st.lastWord = f.word;
    st.lastLane = f.lane;
    f.el = document.createElement('div');
    f.el.className = 'fruit';
    f.el.style.left = (f.lane + 0.5) * 100 / count + '%';
    f.el.innerHTML = '<span class="pic">' + pick(FRUITS) + '</span><span class="word"></span>';
    showWord(f);
    el.sky.appendChild(f.el);
    st.fruit.push(f);
    st.sinceSpawn = 0;
  }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }

  // Words of a pair that are done turn green.
  function showWord(f) {
    f.el.querySelector('.word').innerHTML = f.parts.map(function (w, i) {
      return i < f.part ? '<span class="ok">' + esc(w) + '</span>' : esc(w);
    }).join(' ');
  }

  function drop(f) {
    st.fruit.splice(st.fruit.indexOf(f), 1);
    if (st.half === f) st.half = null;
  }

  // More fruit at once only when the child is faster than the starting pace.
  function room() {
    var p = PACE[st.kind];
    return st.pace < p[0] * 0.65 ? 3 : st.pace < p[0] * 0.92 ? 2 : 1;
  }
  function setPace(k) {
    var p = PACE[st.kind];
    st.pace = Math.min(p[2], Math.max(p[1], st.pace * k));
  }

  function caught(f) {
    drop(f);
    st.caught++;
    setPace(0.95);
    el.count.textContent = '🧺 ' + st.caught;
    cb.onSound('item');
    moveKid(f);
    f.el.classList.add('caught');
    f.el.style.transform = 'translate(-50%,' + (st.ground + 10) + 'px) scale(.45)';
    setTimeout(function () { f.el.remove(); }, 420);
    if (el.kid.animate) {
      el.kid.animate([{ transform: 'translateX(-50%)' }, { transform: 'translateX(-50%) translateY(-16px)' },
        { transform: 'translateX(-50%)' }], { duration: 300, delay: 250 });
    }
  }

  function landed(f) {
    drop(f);
    setPace(1.18);
    if (st.missed.indexOf(f.word) < 0) st.missed.push(f.word);
    f.el.classList.add('landed');
    setTimeout(function () { f.el.remove(); }, 500);
  }

  function moveKid(f) { el.kid.style.left = f.el.style.left; }

  // Does the text typed so far fit this fruit? A half-typed pair comes first.
  function fits(f) {
    if (st.half && st.half !== f) return false;
    if (!st.value) return true;
    var s = VnText.judge(st.value, f.parts[f.part]);
    return s === 'done' || s === 'typing' || s === 'marks';
  }

  // The fruit the child is (or should be) typing: the lowest one that fits.
  function aim() {
    var best = null;
    st.fruit.forEach(function (f) { if (fits(f) && (!best || f.y > best.y)) best = f; });
    if (best === st.target) return;
    st.target = best;
    st.fruit.forEach(function (f) { f.el.classList.toggle('aim', f === best); });
    if (best) moveKid(best);
    renderHint();
  }

  // ---------- main loop ----------
  function frame(now) {
    if (!st) return;
    // A hidden tab stops the loop; the cap makes that a pause.
    var dt = Math.min(100, now - (st.now || now));
    st.now = now;
    if (st.started) {
      st.time += dt;
      st.sinceSpawn += dt;
      st.sinceInput += dt;
      var over = st.time >= st.limit;
      st.fruit.slice().forEach(function (f) {
        f.y += dt / 1000 / st.pace;
        var busy = (f === st.half || (f === st.target && st.value)) && st.sinceInput < HOLD_MS;
        if (f.y >= 1 && busy) f.y = 1;
        if (f.y >= 1 && !busy) landed(f);
        else f.el.style.transform = 'translate(-50%,' + f.y * st.ground + 'px)';
      });
      // The faster the child, the closer together the fruit come.
      var max = room(), gap = st.fruit.length ? st.pace * 350 / max : 400;
      if (!over && st.fruit.length < max && st.sinceSpawn > gap) spawn();
      aim();
      showClock();
      if (over && !st.fruit.length) return finish();
    }
    st.raf = requestAnimationFrame(frame);
  }

  function showClock() {
    var left = Math.max(0, Math.ceil((st.limit - st.time) / 1000));
    if (left === st.left) return;
    st.left = left;
    el.clock.textContent = '⏱️ ' + Math.floor(left / 60) + ':' + ('0' + left % 60).slice(-2);
  }

  function measure() {
    // Fruit stop above the grass, where the kid stands.
    st.ground = el.sky.clientHeight - el.kid.offsetHeight * 0.55 - 100;
  }

  // ---------- hint and echo ----------
  function kbd(info) { return '<kbd>' + esc(info.label || 'phím cách') + '</kbd>'; }

  function renderHint() {
    var f = st.target, html = '';
    if (!f) html = st.value ? 'Bấm <kbd>phím cách</kbd> để gõ lại chữ khác' : '&nbsp;';
    else if (st.mode === 'key') {
      var k = Typing.keyInfo(f.word);
      html = 'Gõ ' + kbd(k) + ' bằng <b>' + k.fingerName + '</b>';
    } else {
      var steps = (st.scheme ? [st.scheme] : ['telex', 'vni']).map(function (s) { return VnText.nextKey(st.value, f.parts[f.part], s); });
      var keys = [];
      steps.forEach(function (s) { var h = kbd(Typing.keyInfo(s.key)); if (keys.indexOf(h) < 0) keys.push(h); });
      var name = steps[0].name;
      html = steps[0].kind === 'space' ? 'Đúng rồi! Bấm ' + keys[0] + (f.part < f.parts.length - 1 ? ' rồi gõ từ tiếp theo' : ' để hứng')
        : (name ? '<b>' + name[0].toUpperCase() + name.slice(1) + '</b>: gõ ' : 'Gõ ') + keys.join(' hoặc ');
    }
    el.hint.innerHTML = html;
  }

  function echo(msg) {
    el.echo.classList.toggle('msg', !!msg);
    el.echo.textContent = msg || st.value;
  }

  // ---------- keys ----------
  function onKeyDown(e) {
    if (!st || e.ctrlKey || e.metaKey || e.altKey) return;
    if (!st.started) {
      if (e.code === 'Space') { e.preventDefault(); begin(); }
      return;
    }
    if (st.mode === 'ime') {
      if (e.key === 'Tab' || e.key === 'Enter') { e.preventDefault(); return; }
      if (e.code && e.key !== 'Shift') st.code = e.code;
      focusBox();
      return;
    }
    // Same rule as lessons: event.key, or the key position when an IME hides it.
    var ch = e.key && e.key.length === 1 ? e.key.toLowerCase() : Typing.charAt(e.code);
    if (!ch) return;
    e.preventDefault();
    if (e.repeat || ch === ' ') return;
    var hit = null;
    st.fruit.forEach(function (f) { if (f.word === ch && (!hit || f.y > hit.y)) hit = f; });
    if (hit) { caught(hit); aim(); } else oops();
  }

  function oops() {
    cb.onSound('bad');
    if (st.target && st.target.el.animate) {
      st.target.el.querySelector('.word').animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' },
        { transform: 'translateX(8px)' }, { transform: 'translateX(0)' }], { duration: 260 });
    }
  }

  function clearBox() {
    el.box.value = '';
    st.value = '';
    st.code = '';
  }

  function onInput(e) {
    if (!st || !st.started) return;
    var raw = el.box.value.normalize('NFC').toLowerCase();
    var cut = raw.search(/\s/);
    if (cut >= 0) {
      if (!e.isComposing) endWord(raw.slice(0, cut));
      return;
    }
    if (raw === st.value) return;
    var scheme = VnText.detectScheme(st.value, raw, st.code);
    if (scheme && scheme !== st.scheme) { st.scheme = scheme; cb.onScheme(scheme); }
    var grew = raw.length >= st.value.length;
    st.code = '';
    st.value = raw;
    st.sinceInput = 0;
    clearTimeout(st.timer);
    echo();
    st.timer = setTimeout(function () { if (grew && raw && !st.target) oops(); }, SETTLE_MS);
    aim();
    renderHint();
  }

  // Space pressed: catch the lowest fruit with exactly this word.
  function endWord(raw) {
    clearTimeout(st.timer);
    var hit = null, imeOff = false;
    st.fruit.forEach(function (f) {
      if (st.half && st.half !== f) return;
      var s = raw ? VnText.judge(raw, f.parts[f.part]) : '';
      if (s === 'done' && (!hit || f.y > hit.y)) hit = f;
      if (s === 'imeOff') imeOff = true;
    });
    clearBox();
    st.sinceInput = 0;
    if (hit && ++hit.part < hit.parts.length) {
      st.half = hit;
      showWord(hit);
      cb.onSound('good');
      echo();
    } else if (hit) { caught(hit); echo(); }
    else if (raw) {
      oops();
      echo(imeOff ? 'Dấu chưa hiện ra. Nhờ bố mẹ bật bộ gõ tiếng Việt nhé!' : 'Chưa đúng chữ nào, mình gõ lại nhé!');
    }
    st.target = null;
    aim();
    renderHint();
  }

  function focusBox() { if (st && st.started && st.mode === 'ime') el.box.focus({ preventScroll: true }); }
  function onBlur() { setTimeout(focusBox, 0); }

  // ---------- start / stop ----------
  function begin() {
    st.started = true;
    el.intro.hidden = true;
    measure();
    cb.onSound('item');
    spawn();
    focusBox();
  }

  function finish() {
    var result = { caught: st.caught, missed: st.missed.slice(0, 5), ms: st.time };
    stop();
    cb.onFinish(result);
  }

  // game: { ime, words, seconds }; kidHtml: picture of the child.
  function start(game, scheme, kidHtml, callbacks) {
    stop();
    cb = callbacks;
    el = { sky: $('sky'), kid: $('catcher'), clock: $('game-clock'), count: $('game-count'), echo: $('game-echo'),
      hint: $('game-hint'), box: $('game-box'), intro: $('game-intro') };
    var mode = game.ime ? 'ime' : 'key';
    var kind = game.words[0].indexOf(' ') > 0 ? 'pair' : mode;
    st = { mode: mode, kind: kind, half: null, words: game.words, limit: game.seconds * 1000, pace: PACE[kind][0], scheme: scheme,
      fruit: [], target: null, caught: 0, missed: [], started: false, time: 0, sinceSpawn: 0, sinceInput: 0,
      value: '', code: '', timer: 0, left: -1, lastWord: null, lastLane: -1, ground: 0 };
    el.sky.querySelectorAll('.fruit').forEach(function (f) { f.remove(); });
    el.kid.innerHTML = '<span class="who">' + kidHtml + '</span><span class="basket">🧺</span>';
    el.kid.style.left = '50%';
    el.count.textContent = '🧺 0';
    el.hint.innerHTML = '&nbsp;';
    el.echo.hidden = el.box.hidden = mode !== 'ime';
    $('game-intro-ime').hidden = mode !== 'ime';
    el.intro.hidden = false;
    clearBox();
    echo();
    showClock();
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', measure);
    window.addEventListener('focus', focusBox);
    el.box.addEventListener('input', onInput);
    el.box.addEventListener('compositionend', onInput);
    el.box.addEventListener('blur', onBlur);
    st.raf = requestAnimationFrame(frame);
  }

  // Returns the time played if a game was still running, else 0.
  function stop() {
    if (!st) return 0;
    var ms = st.time;
    cancelAnimationFrame(st.raf);
    clearTimeout(st.timer);
    st = null;
    document.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('resize', measure);
    window.removeEventListener('focus', focusBox);
    el.box.removeEventListener('input', onInput);
    el.box.removeEventListener('compositionend', onInput);
    el.box.removeEventListener('blur', onBlur);
    el.box.blur();
    return ms;
  }

  return { start: start, stop: stop };
})();
