// Shared UI: profiles, lesson map, result screen, sounds, saving progress.

var Sound = (function () {
  var ctx = null;
  function tone(freq, at, dur, type, vol) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.value = freq;
    g.gain.setValueAtTime(vol || 0.1, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g).connect(ctx.destination);
    o.start(at);
    o.stop(at + dur + 0.02);
  }
  function play(name) {
    if (!name) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      var t = ctx.currentTime;
      if (name === 'good') tone(880, t, 0.07, 'sine', 0.06);
      else if (name === 'bad') tone(150, t, 0.18, 'triangle', 0.18);
      else if (name === 'item') { tone(660, t, 0.08, 'sine', 0.08); tone(990, t + 0.07, 0.12, 'sine', 0.08); }
      else if (name === 'win') [523, 659, 784, 1047].forEach(function (f, i) { tone(f, t + i * 0.13, 0.25, 'triangle', 0.12); });
      else if (name === 'soft') [392, 330].forEach(function (f, i) { tone(f, t + i * 0.18, 0.3, 'sine', 0.1); });
      else if (name === 'click') tone(520, t, 0.05, 'sine', 0.06);
    } catch (e) { /* no audio: play silently */ }
  }
  return { play: play };
})();

var App = (function () {
  var KEY = 'gophimvui.v1';
  // Each face has a picture in assets/images/emoji/ (file name = Unicode code point).
  var FACES = ['🐭', '🐃', '🐯', '🐱', '🐲', '🐍', '🐴', '🐐', '🐵', '🐔', '🐶', '🐷', '🐿️', '🐘',
    '🦊', '🐼', '🐸', '🐙', '🐢', '🐧', '🐰', '🦁'];
  var data = load();
  var newFace = FACES[0];
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  // Picture of a face; an old profile may have a face without picture: show the emoji itself.
  function faceHtml(f) {
    if (FACES.indexOf(f) < 0) return esc(f);
    return '<img class="face-img" src="assets/images/emoji/' + f.codePointAt(0).toString(16) + '.svg" alt="' + f + '" draggable="false">';
  }

  // ---------- storage ----------
  function load() {
    try {
      var d = JSON.parse(localStorage.getItem(KEY));
      if (d && Array.isArray(d.profiles)) return d;
    } catch (e) { /* broken data: start fresh */ }
    return { profiles: [], current: null };
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(data)); }
  function kid() {
    return data.profiles.filter(function (p) { return p.id === data.current; })[0] || null;
  }

  // ---------- lessons ----------
  // Lessons of a stage for this kid (some are only for one input method).
  function lessonsOf(p, stage) {
    return stage.lessons.filter(function (l) { return !l.scheme || l.scheme === p.scheme; });
  }
  // All lessons for this kid, in playing order.
  function allLessons(p) {
    var list = [];
    TYPING_STAGES.forEach(function (s) { list = list.concat(lessonsOf(p, s)); });
    return list;
  }
  function starsOf(p, lessonId) { return (p.stars && p.stars[lessonId]) || 0; }
  function isUnlocked(p, lesson) {
    var list = allLessons(p), i = list.indexOf(lesson);
    return p.openAll || i === 0 || starsOf(p, lesson.id) >= 1 || starsOf(p, list[i - 1].id) >= 1;
  }
  function totalStars(p) {
    return allLessons(p).reduce(function (n, l) { return n + starsOf(p, l.id); }, 0);
  }
  function stageDone(p, stage) {
    return stage.lessons.length > 0 && lessonsOf(p, stage).every(function (l) { return starsOf(p, l.id) >= 1; });
  }
  function stars(n) {
    var html = '';
    for (var i = 0; i < 3; i++) html += '<span class="star' + (i < n ? '' : ' off') + '">⭐</span>';
    return html;
  }

  // Save the stars of a finished lesson. Returns the badge won now (a stage)
  // and the next lesson.
  function award(p, lesson, n) {
    var stage = TYPING_STAGES.filter(function (s) { return s.lessons.indexOf(lesson) >= 0; })[0];
    var had = stageDone(p, stage);
    if (n > starsOf(p, lesson.id)) p.stars[lesson.id] = n;
    save();
    var list = allLessons(p);
    return { badge: !had && stageDone(p, stage) ? stage : null, next: list[list.indexOf(lesson) + 1] || null };
  }
  function badgeHtml(stage) {
    return '<span class="ico">' + stage.icon + '</span><br>Huy hiệu mới: <b>' + esc(stage.name) + '</b>';
  }

  // ---------- free practice ----------
  // Pool of items made only of what this kid has learned: words of finished
  // lessons plus PRACTICE_WORDS spelled with learned letters and marks.
  // Returns null when nothing is finished yet.
  function freePool(p) {
    var done = allLessons(p).filter(function (l) { return !l.scheme && starsOf(p, l.id) >= 1; });
    if (!done.length && p.openAll) done = allLessons(p).filter(function (l) { return !l.scheme; });
    if (!done.length) return null;
    var ime = done.some(function (l) { return l.ime; }); // until then: key drills
    var known = {}, pool = [];
    function parts(w) { return w.normalize('NFD').split(''); }
    function put(w) { if (pool.indexOf(w) < 0) pool.push(w); }
    done.forEach(function (l) {
      (l.lines ? l.lines.join(' ') : l.text).normalize('NFC').split(' ').forEach(function (item) {
        var w = item.toLowerCase();
        parts(w).forEach(function (c) { known[c] = true; });
        // From sentences and names take only the letters: loose words may turn
        // rude next to each other, names need capitals.
        if (!!l.ime !== ime || l.lines || w !== item) return;
        if (!ime || w.length > 1) put(w);
      });
    });
    if (ime) {
      PRACTICE_WORDS.forEach(function (w) {
        if (parts(w).every(function (c) { return known[c]; })) put(w);
      });
    }
    return { ime: ime, words: pool };
  }

  // ---------- weak keys ----------
  // p.weak = { unit: score }, units as in VnText.units ('m', 'ê', 'dấu hỏi').
  // A slip adds 1, typing it right takes off a little, so a unit stays weak
  // only while the child misses it more than about once in 9 times.
  var WEAK_FADE = 0.12, WEAK_MAX = 8, WEAK_MIN = 2;

  // r: what was practised in a lesson, finished or not (see Typing).
  function learn(p, r) {
    Report.add(p, r);
    var weak = p.weak = p.weak || {};
    Object.keys(r.slips).concat(Object.keys(weak)).forEach(function (u, i, all) {
      if (all.indexOf(u) !== i) return;
      var score = Math.min(WEAK_MAX, (weak[u] || 0) + (r.slips[u] || 0)) - WEAK_FADE * (r.used[u] || 0);
      if (score > 0) weak[u] = Math.round(score * 100) / 100;
      else delete weak[u];
    });
    save();
  }

  // The (up to 3) weakest units that these words can train.
  function weakUnits(p, words) {
    var has = {};
    words.forEach(function (w) { VnText.units(w).forEach(function (u) { has[u] = true; }); });
    return allWeak(p).filter(function (u) { return has[u]; }).slice(0, 3);
  }
  function allWeak(p) {
    var weak = p.weak || {};
    return Object.keys(weak).filter(function (u) { return weak[u] >= WEAK_MIN; })
      .sort(function (a, b) { return weak[b] - weak[a]; });
  }

  // Goes through the shuffled pool, then shuffles again; never the same twice in a row.
  // About half of the words are picked for a weak unit (fewer when only a few words have it).
  function drawer(words, weak) {
    var bag = [], last = null, recent = [];
    var lists = weak.map(function (u) {
      return words.filter(function (w) { return VnText.units(w).indexOf(u) >= 0; });
    });
    function extra() {
      if (!lists.length || Math.random() < 0.5) return null;
      var list = lists[Math.floor(Math.random() * lists.length)].filter(function (w) { return recent.indexOf(w) < 0; });
      return Math.random() < list.length / 6 ? list[Math.floor(Math.random() * list.length)] : null;
    }
    return function () {
      var w = extra() || next();
      recent = recent.concat(w).slice(-5);
      return last = w;
    };
    function next() {
      if (!bag.length) bag = words.slice();
      var i = Math.floor(Math.random() * bag.length);
      if (bag[i] === last && bag.length > 1) i = (i + 1) % bag.length;
      return bag.splice(i, 1)[0];
    }
  }

  function openFree() {
    var p = kid(), pool = freePool(p), ok = !!pool;
    var weak = ok ? weakUnits(p, pool.words) : [];
    $('free-weak').hidden = !weak.length;
    $('free-weak').innerHTML = 'Mình sẽ gặp lại nhiều hơn: ' +
      weak.map(function (u) { return '<span>' + esc(u) + '</span>'; }).join('');
    $('free-text').textContent = ok ? 'Từ ngẫu nhiên trong những phím con đã học. Con muốn luyện bao lâu?'
      : 'Con học xong bài đầu tiên rồi mình luyện nhé!';
    $('free-times').hidden = !ok;
    $('free-times').querySelectorAll('button').forEach(function (b) {
      var n = ok ? best(p, freeId(p, pool, b.dataset.min)) : 0;
      b.innerHTML = b.dataset.min + ' phút' + (n ? '<small>🏆 ' + n + ' chữ</small>' : '');
    });
    $('free-box').hidden = false;
  }

  function startFree(minutes) {
    var p = kid(), pool = freePool(p);
    $('free-box').hidden = true;
    play(p, {
      free: true, minutes: minutes, bestId: freeId(p, pool, minutes), title: 'Luyện ' + minutes + ' phút', ime: pool.ime,
      intro: 'Cứ gõ thật đúng, không cần vội. Đồng hồ chạy khi con gõ phím đầu tiên.',
      text: pool.words.join(' '), draw: drawer(pool.words, weakUnits(p, pool.words))
    });
  }

  // ---------- rewards ----------
  // Personal bests: p.best = { 'game-home': fruit, 'free-3': words, 'keys-3': key drills }.
  function best(p, id) { return (p.best && p.best[id]) || 0; }
  // Saves a new best. Returns the line to show ('' if there is nothing to say).
  function record(p, id, n, unit) {
    var old = best(p, id);
    if (n > old) {
      p.best = p.best || {};
      p.best[id] = n;
      save();
      return old ? '🏆 Kỷ lục mới! Lần trước là ' + old + ' ' + unit + '.' : '🏆 Kỷ lục đầu tiên của con!';
    }
    return old ? '🏆 Kỷ lục của con: ' + old + ' ' + unit : '';
  }
  function freeId(p, pool, minutes) { return (pool.ime ? 'free-' : 'keys-') + minutes; }

  // All stages done: the certificate is ready. Remembers the day it happened.
  function certReady(p) {
    if (!TYPING_STAGES.every(function (s) { return stageDone(p, s); })) return false;
    if (!p.doneOn) { p.doneOn = Report.keyOf(new Date()); save(); }
    return true;
  }

  function showCert() {
    var p = kid(), d = p.doneOn.split('-');
    $('cert-face').innerHTML = faceHtml(p.face);
    $('cert-name').textContent = p.name;
    $('cert-stars').textContent = '⭐ ' + totalStars(p) + ' ngôi sao';
    $('cert-date').textContent = 'Ngày ' + +d[2] + ' tháng ' + +d[1] + ' năm ' + d[0];
    show('screen-cert');
    Sound.play('win');
  }

  // ---------- catch the fruit (end of a stage) ----------
  function gameOpen(p, stage) {
    var list = lessonsOf(p, stage);
    return p.openAll || starsOf(p, list[list.length - 1].id) >= 1;
  }

  // Keys of the stage, or its words when it has lessons with marks.
  function gameItems(stage) {
    if (stage.game.words) return { ime: true, words: stage.game.words, seconds: stage.game.seconds };
    var ime = stage.lessons.some(function (l) { return l.ime; }), out = [];
    stage.lessons.forEach(function (l) {
      if (!!l.ime !== ime || l.lines || l.scheme) return;
      l.text.normalize('NFC').split(ime ? ' ' : '').forEach(function (w) {
        if (w !== ' ' && (!ime || w.length > 1) && out.indexOf(w) < 0) out.push(w);
      });
    });
    return { ime: ime, words: out, seconds: stage.game.seconds };
  }

  function startGame(stage) {
    var p = kid();
    $('game-end').hidden = true;
    show('screen-game');
    if (document.activeElement) document.activeElement.blur();
    Catch.start(gameItems(stage), p.scheme, faceHtml(p.face), {
      onSound: Sound.play,
      onScheme: function (scheme) { p.scheme = scheme; save(); },
      onFinish: function (r) {
        Report.add(p, r);
        save();
        $('game-end-best').textContent = record(p, 'game-' + stage.id, r.caught, 'quả');
        $('game-end-count').textContent = r.caught;
        $('game-end-praise').textContent = (r.caught ? 'Giỏi lắm, ' : 'Mình thử lại nhé, ') + p.name + '!';
        $('game-end-missed').innerHTML = r.missed.length
          ? 'Lần sau hứng nốt: ' + r.missed.map(function (w) { return '<span>' + esc(w) + '</span>'; }).join('')
          : 'Không rơi quả nào! 🎉';
        $('game-again').onclick = function () { Sound.play('click'); startGame(stage); };
        $('game-end').hidden = false;
        Sound.play(r.caught ? 'win' : 'soft');
      }
    });
  }

  // ---------- screens ----------
  function stopAll() {
    // Left in the middle: what was done still counts.
    var typed = Typing.stop(), played = Catch.stop(), p = kid();
    if (p && typed) learn(p, typed);
    if (p && played) { Report.add(p, { ms: played }); save(); }
    $('game-end').hidden = true;
  }
  function show(id) {
    document.querySelectorAll('.screen').forEach(function (s) { s.classList.toggle('on', s.id === id); });
  }

  var SCHEMES = [[null, 'Tự nhận ra'], ['telex', 'Telex'], ['vni', 'VNI']];
  var SCHEME_NAME = { telex: 'Telex', vni: 'VNI' };
  var editing = null;   // profile being edited, null = adding a new kid
  var formScheme = null;
  var UNLOCKS = [[false, 'Lần lượt từng bài'], [true, 'Mở hết các bài']];
  var formOpenAll = false;

  function showProfiles() {
    stopAll();
    var html = data.profiles.map(function (p) {
      return '<div class="kid-wrap"><button class="kid" data-id="' + p.id + '"><div class="face">' + faceHtml(p.face) + '</div>' +
        '<div class="name">' + esc(p.name) + '</div><div class="meta">' +
        (p.scheme ? SCHEME_NAME[p.scheme] + ' · ' : '') + '⭐ ' + totalStars(p) + '</div></button>' +
        '<button class="kid-edit" data-edit="' + p.id + '" title="Sửa thông tin bé">✏️</button></div>';
    }).join('');
    html += '<button class="kid add" id="add-kid"><div class="face">➕</div><div class="name">Thêm bé</div></button>';
    $('kids').innerHTML = html;
    $('kids').querySelectorAll('.kid[data-id]').forEach(function (b) {
      b.onclick = function () { Sound.play('click'); data.current = b.dataset.id; save(); showMap(); };
    });
    $('kids').querySelectorAll('[data-edit]').forEach(function (b) {
      b.onclick = function () { Sound.play('click'); openForm(findKid(b.dataset.edit)); };
    });
    $('add-kid').onclick = function () { Sound.play('click'); openForm(null); };
    $('add-form').hidden = true;
    $('btn-parents').hidden = !data.profiles.length;
    if (!data.profiles.length) openForm(null);
    show('screen-profiles');
  }

  // ---------- parents' corner ----------
  function showParents(p) {
    renderChoice('parent-kids', data.profiles.map(function (k) { return [k, esc(k.name)]; }), p, showParents);
    $('parent-kids').hidden = data.profiles.length < 2;
    $('parent-who').innerHTML = faceHtml(p.face) + ' ' + esc(p.name);
    Report.render($('report'), p, allWeak(p).slice(0, 8), TYPING_STAGES.map(function (s, i) {
      var list = lessonsOf(p, s);
      return { name: 'Chặng ' + (i + 1) + ': ' + esc(s.name), all: list.length,
        done: list.filter(function (l) { return starsOf(p, l.id) >= 1; }).length };
    }));
    show('screen-parents');
  }

  function findKid(id) {
    return data.profiles.filter(function (p) { return p.id === id; })[0] || null;
  }

  // Add form (p = null) or edit form (p = profile).
  function openForm(p) {
    editing = p;
    newFace = p ? p.face : FACES[0];
    formScheme = p ? p.scheme : null;
    formOpenAll = !!(p && p.openAll);
    $('form-title').textContent = p ? 'Sửa thông tin bé' : 'Thêm bé mới';
    $('kid-name').value = p ? p.name : '';
    $('scheme-row').hidden = !p;
    $('unlock-row').hidden = !p;
    $('delete-zone').hidden = !p;
    $('delete-confirm').hidden = true;
    $('btn-delete').hidden = false;
    $('btn-cancel').hidden = !data.profiles.length;
    $('btn-save').textContent = p ? 'Lưu ✔' : 'Xong ✔';
    renderFaces();
    renderChoices();
    $('add-form').hidden = false;
    $('kid-name').focus();
  }

  function renderFaces() {
    $('faces').innerHTML = FACES.map(function (f) {
      return '<button type="button" data-face="' + f + '" class="' + (f === newFace ? 'on' : '') + '">' + faceHtml(f) + '</button>';
    }).join('');
    $('faces').querySelectorAll('button').forEach(function (b) {
      b.onclick = function () { Sound.play('click'); newFace = b.dataset.face; renderFaces(); };
    });
  }

  // Row of buttons, one selected. options: [[value, label], ...]
  function renderChoice(id, options, value, onPick) {
    $(id).innerHTML = options.map(function (o, i) {
      return '<button type="button" data-i="' + i + '" class="' + (o[0] === value ? 'on' : '') + '">' + o[1] + '</button>';
    }).join('');
    $(id).querySelectorAll('button').forEach(function (b) {
      b.onclick = function () { Sound.play('click'); onPick(options[b.dataset.i][0]); renderChoices(); };
    });
  }
  function renderChoices() {
    renderChoice('schemes', SCHEMES, formScheme, function (v) { formScheme = v; });
    renderChoice('unlocks', UNLOCKS, formOpenAll, function (v) { formOpenAll = v; });
  }

  function saveKid(e) {
    e.preventDefault();
    var name = $('kid-name').value.trim().slice(0, 14);
    if (!name) { $('kid-name').focus(); return; }
    if (editing) {
      editing.name = name;
      editing.face = newFace;
      editing.scheme = formScheme;
      editing.openAll = formOpenAll;
      save();
      Sound.play('item');
      showProfiles();
      return;
    }
    var p = { id: 'k' + Date.now(), name: name, face: newFace, scheme: null, stars: {} };
    data.profiles.push(p);
    data.current = p.id;
    save();
    Sound.play('item');
    showMap();
  }

  function deleteKid() {
    data.profiles = data.profiles.filter(function (p) { return p !== editing; });
    if (data.current === editing.id) data.current = null;
    editing = null;
    save();
    Sound.play('soft');
    showProfiles();
  }

  function showMap() {
    stopAll();
    var p = kid();
    if (!p) return showProfiles();
    $('map-who').innerHTML = faceHtml(p.face) + ' ' + esc(p.name);
    $('map-stars').textContent = '⭐ ' + totalStars(p);
    var streak = Report.streak(p);
    $('map-streak').hidden = !streak.days;
    $('map-streak').classList.toggle('wait', !streak.today);
    $('map-streak').title = streak.today ? 'Hôm nay con đã luyện rồi!' : 'Hôm nay mình luyện một chút nhé!';
    $('map-streak').innerHTML = '<span class="fire">🔥</span> ' + streak.days + ' ngày';
    var html = '';
    var hasNow = false; // only the first lesson without stars glows
    TYPING_STAGES.forEach(function (s, si) {
      var soon = !s.lessons.length;
      html += '<div class="stage' + (soon ? ' locked' : '') + '"><h2>' +
        '<span class="badge' + (stageDone(p, s) ? ' got' : '') + '">' + s.icon + '</span>' +
        'Chặng ' + (si + 1) + ': ' + esc(s.name) + ' <small>' + esc(s.sub) + (soon ? ' · sắp có' : '') + '</small></h2>';
      if (!soon) {
        html += '<div class="lessons">';
        lessonsOf(p, s).forEach(function (l, li) {
          var n = starsOf(p, l.id), open = isUnlocked(p, l);
          var cls = !open ? 'lock' : (n ? 'done' : (hasNow ? 'open' : 'now'));
          if (cls === 'now') hasNow = true;
          html += '<button class="lesson ' + cls + '" data-id="' + l.id + '"' + (open ? '' : ' disabled') + '>' +
            '<div class="dot">' + (open ? esc(l.label || String(li + 1)) : '🔒') + '</div>' +
            '<div class="t">' + esc(l.title) + '</div>' +
            '<div class="s">' + (open ? stars(n) : '') + '</div></button>';
        });
        if (s.game) {
          var ready = gameOpen(p, s);
          html += '<button class="lesson ' + (ready ? 'play' : 'lock') + '" data-game="' + si + '"' + (ready ? '' : ' disabled') + '>' +
            '<div class="dot">' + (ready ? '🎮' : '🔒') + '</div><div class="t">Hứng quả</div>' +
            '<div class="s">' + (best(p, 'game-' + s.id) ? '🏆 ' + best(p, 'game-' + s.id) : '') + '</div></button>';
        }
        html += '</div>';
      }
      html += '</div>';
    });
    var cert = certReady(p);
    html += '<div class="stage cert-row"><span class="badge' + (cert ? ' got' : '') + '">📜</span><p><b>Giấy khen</b><br>' +
      (cert ? 'Con đã xong cả ' + TYPING_STAGES.length + ' chặng!' : 'Xong cả ' + TYPING_STAGES.length + ' chặng là có giấy khen ghi tên con.') +
      '</p>' + (cert ? '<button class="btn green" id="btn-cert">Xem giấy khen</button>' : '') + '</div>';
    $('stages').innerHTML = html;
    if (cert) $('btn-cert').onclick = showCert;
    $('stages').querySelectorAll('.lesson:not([disabled])').forEach(function (b) {
      b.onclick = function () {
        Sound.play('click');
        if (b.dataset.game) startGame(TYPING_STAGES[b.dataset.game]);
        else startLesson(b.dataset.id);
      };
    });
    show('screen-map');
    var now = $('stages').querySelector('.lesson.now');
    if (now) now.scrollIntoView({ block: 'center' });
  }

  function startLesson(id) {
    var p = kid();
    play(p, allLessons(p).filter(function (l) { return l.id === id; })[0]);
  }

  // The 3D friend (js/buddy3d.js) moves into `id` and greets with `mood`.
  // Computers that cannot show 3D keep the box hidden.
  function showBuddy(id, mood) {
    Buddy3D.mount($(id)).then(function (ready) {
      $(id).classList.toggle('on', ready);
      if (ready) Buddy3D.react(mood);
    });
  }
  // The buddy's reaction to each typing sound; single right keys get none, to keep eyes on the words.
  var BUDDY_MOODS = { item: 'cheer', bad: 'shake' };

  function play(p, lesson) {
    $('practice-title').textContent = lesson.title;
    $('practice-who').innerHTML = faceHtml(p.face) + ' ' + esc(p.name);
    show('screen-practice');
    showBuddy('practice-buddy', 'wave');
    if (document.activeElement) document.activeElement.blur();
    Typing.start(lesson, p.scheme, {
      onFinish: showResult,
      onSound: function (name) {
        Sound.play(name);
        if (BUDDY_MOODS[name]) Buddy3D.react(BUDDY_MOODS[name]);
      },
      onScheme: function (scheme) { p.scheme = scheme; save(); }
    });
  }

  function showResult(r) {
    var p = kid(), hadCert = !!p.doneOn, wasToday = Report.streak(p).today;
    learn(p, r.practised);
    var free = r.lesson.free; // free practice: stars are shown, not saved
    var won = free ? { badge: null, next: null } : award(p, r.lesson, r.stars), next = won.next;

    var praise = [free ? 'Mình luyện thêm nhé!' : 'Mình tập lại nhé!', 'Khá lắm', 'Giỏi lắm', 'Tuyệt vời'][r.stars];
    $('result-stars').innerHTML = stars(r.stars);
    $('result-praise').textContent = praise + (r.stars ? ', ' + p.name + '!' : '');
    $('result-acc').textContent = r.accuracy + '%';
    $('result-count').textContent = r.items;
    $('result-speed').textContent = r.perMinute;
    $('result-missed').innerHTML = r.missed.length
      ? 'Tập thêm chút nữa: ' + r.missed.map(function (c) { return '<span>' + esc(c) + '</span>'; }).join('')
      : 'Không sai phím nào! 🎉';
    $('result-badge').hidden = !won.badge;
    $('result-badge-text').innerHTML = won.badge ? badgeHtml(won.badge) : '';

    var news = [], streak = Report.streak(p);
    // Accuracy first: a careless round sets no record.
    if (free && r.stars) news.push(record(p, r.lesson.bestId, r.items, 'chữ'));
    if (streak.today && !wasToday && streak.days > 1) news.push('🔥 Con đã luyện ' + streak.days + ' ngày rồi!');
    if (certReady(p) && !hadCert) news.push('📜 Xong cả ' + TYPING_STAGES.length + ' chặng! Giấy khen đang chờ con ở cuối bản đồ.');
    $('result-news').innerHTML = news.filter(Boolean).join('<br>');

    var canNext = r.stars >= 1 && next;
    $('btn-next').hidden = !canNext;
    $('btn-replay').className = 'btn ' + (canNext ? 'white' : 'green');
    $('btn-replay').onclick = function () { if (free) startFree(r.lesson.minutes); else startLesson(r.lesson.id); };
    $('btn-next').onclick = function () { startLesson(next.id); };
    $('result-tip').textContent = canNext ? 'Bấm Enter để học bài tiếp' : 'Bấm Enter để chơi lại';
    show('screen-result');
    showBuddy('result-buddy', r.stars ? 'happy' : 'nod');
    Sound.play(r.stars ? 'win' : 'soft');
  }

  // Enter on the result screen = the main button.
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' || !$('screen-result').classList.contains('on')) return;
    e.preventDefault();
    ($('btn-next').hidden ? $('btn-replay') : $('btn-next')).click();
  });

  function init() {
    $('kid-form').onsubmit = saveKid;
    $('add-form').onclick = function (e) { if (e.target === this && data.profiles.length) this.hidden = true; };
    $('btn-cancel').onclick = function () { Sound.play('click'); $('add-form').hidden = true; };
    $('btn-delete').onclick = function () {
      Sound.play('click');
      $('delete-name').textContent = editing.name;
      $('btn-delete').hidden = true;
      $('delete-confirm').hidden = false;
      $('delete-confirm').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };
    $('btn-delete-no').onclick = function () {
      Sound.play('click');
      $('delete-confirm').hidden = true;
      $('btn-delete').hidden = false;
    };
    $('btn-delete-yes').onclick = deleteKid;
    $('btn-home').onclick = function () { Sound.play('click'); showProfiles(); };
    $('btn-parents').onclick = function () { Sound.play('click'); showParents(kid() || data.profiles[0]); };
    $('btn-parents-back').onclick = function () { Sound.play('click'); showProfiles(); };
    $('btn-free').onclick = function () { Sound.play('click'); openFree(); };
    $('btn-free-close').onclick = function () { Sound.play('click'); $('free-box').hidden = true; };
    $('free-box').onclick = function (e) { if (e.target === this) this.hidden = true; };
    $('free-times').querySelectorAll('button').forEach(function (b) {
      b.onclick = function () { Sound.play('click'); startFree(+b.dataset.min); };
    });
    $('btn-cert-back').onclick = function () { Sound.play('click'); showMap(); };
    $('btn-cert-print').onclick = function () { window.print(); };
    $('btn-game-back').onclick = function () { Sound.play('click'); showMap(); };
    $('game-map').onclick = function () { Sound.play('click'); showMap(); };
    $('btn-back').onclick = function () { Sound.play('click'); showMap(); };
    $('btn-map').onclick = function () { Sound.play('click'); showMap(); };
    showProfiles();
  }

  return { init: init };
})();

App.init();
