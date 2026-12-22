// Parents' corner: what a kid practised each day. Stored in the profile:
// p.days = { '2026-12-22': { ms, typeMs, right, wrong } }
//   ms = all practice time (games too); typeMs, right, wrong = lessons and
//   free practice only, for accuracy and speed.

var Report = (function () {
  var KEEP_DAYS = 400, SHOW_DAYS = 14;

  function two(n) { return ('0' + n).slice(-2); }
  function keyOf(d) { return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()); }
  function daysAgo(n) { var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate() - n); }

  // r: { ms, right, wrong } of one lesson, or { ms } of a game.
  function add(p, r) {
    if (!r.ms) return;
    var days = p.days = p.days || {}, k = keyOf(new Date());
    var d = days[k] = days[k] || { ms: 0, typeMs: 0, right: 0, wrong: 0 };
    d.ms += Math.round(r.ms);
    if (r.right || r.wrong) {
      d.typeMs += Math.round(r.ms);
      d.right += r.right;
      d.wrong += r.wrong;
    }
    var oldest = keyOf(daysAgo(KEEP_DAYS));
    Object.keys(days).forEach(function (x) { if (x < oldest) delete days[x]; });
  }

  // Numbers shown for one day or a sum of days (null = nothing to measure).
  function numbers(d) {
    var keys = d.right + d.wrong;
    return {
      minutes: d.ms ? Math.max(1, Math.round(d.ms / 60000)) : 0,
      accuracy: keys ? Math.round(100 * d.right / keys) : null,
      speed: d.typeMs >= 5000 ? Math.round(d.right / (d.typeMs / 60000)) : null
    };
  }

  // The last n days, oldest first.
  function lastDays(p, n) {
    var out = [];
    for (var i = n - 1; i >= 0; i--) {
      var date = daysAgo(i), d = (p.days || {})[keyOf(date)];
      out.push({ date: two(date.getDate()) + '/' + two(date.getMonth() + 1), today: !i, raw: d || null, n: d ? numbers(d) : null });
    }
    return out;
  }

  // Days practised in a row. One day off only pauses the streak, two end it.
  // today: has the child practised today already?
  var STREAK_MS = 30000; // a day counts from half a minute on
  function streak(p) {
    function ok(i) { var d = (p.days || {})[keyOf(daysAgo(i))]; return !!d && d.ms >= STREAK_MS; }
    var today = ok(0), n = 0, off = 0;
    for (var i = today ? 0 : 1; off < 2; i++) {
      if (ok(i)) { n++; off = 0; } else off++;
    }
    return { days: n, today: today };
  }

  // ---------- charts ----------
  var W = 340, H = 170, LEFT = 38, BOTTOM = 26, TOP = 12;

  function niceTop(max, steps) {
    for (var i = 0; i < steps.length; i++) if (max <= steps[i]) return steps[i];
    return Math.ceil(max / 100) * 100;
  }

  // One measure per chart. kind 'bar' (amount per day) or 'line' (level; days off are gaps).
  function chart(days, field, unit, kind, from, to) {
    var step = (W - LEFT - 6) / days.length, plot = H - TOP - BOTTOM;
    function x(i) { return LEFT + step * (i + 0.5); }
    function y(v) { return TOP + plot * (1 - (Math.max(from, v) - from) / (to - from)); }
    var svg = '';
    [from, (from + to) / 2, to].forEach(function (v) {
      svg += '<line class="grid" x1="' + LEFT + '" x2="' + W + '" y1="' + y(v) + '" y2="' + y(v) + '"/>' +
        '<text class="tick" x="' + (LEFT - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + v + '</text>';
    });
    days.forEach(function (d, i) {
      var back = days.length - 1 - i;
      if (back % 4 === 0) {
        svg += '<text class="tick" x="' + x(i) + '" y="' + (H - 6) + '" text-anchor="' + (back ? 'middle' : 'end') + '"' +
          (back ? '' : ' dx="' + step / 2 + '"') + '>' + (d.today ? 'Hôm nay' : d.date) + '</text>';
      }
    });
    var prev = null, dots = '';
    days.forEach(function (d, i) {
      var v = d.n ? d.n[field] : null;
      if (v === null || (kind === 'bar' && !v)) { prev = null; return; }
      if (kind === 'bar') {
        var w = Math.min(16, step - 2), h = Math.max(3, y(from) - y(v)), r = Math.min(4, h);
        svg += '<path class="mark" d="M' + (x(i) - w / 2) + ' ' + y(from) + 'v' + (r - h) + 'q0 ' + -r + ' ' + r + ' ' + -r +
          'h' + (w - 2 * r) + 'q' + r + ' 0 ' + r + ' ' + r + 'v' + (h - r) + 'z"/>';
        return;
      }
      if (prev !== null) {
        svg += '<line class="trend" x1="' + x(prev) + '" y1="' + y(days[prev].n[field]) + '" x2="' + x(i) + '" y2="' + y(v) + '"/>';
      }
      dots += '<circle class="mark dot" cx="' + x(i) + '" cy="' + y(v) + '" r="4.5"/>';
      prev = i;
    });
    svg += dots;
    days.forEach(function (d, i) {
      var v = d.n ? d.n[field] : null;
      var text = d.date + ': ' + (v === null || (kind === 'bar' && !v) ? 'không có' : v + ' ' + unit);
      svg += '<rect class="hit" x="' + (x(i) - step / 2) + '" y="0" width="' + step + '" height="' + (H - BOTTOM) + '" data-tip="' + text +
        '" data-x="' + 100 * x(i) / W + '"/>';
    });
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img">' + svg + '</svg><div class="tip-box" hidden></div>';
  }

  function card(title, body) { return '<div class="card"><h3>' + title + '</h3><div class="plot">' + body + '</div></div>'; }
  function tile(value, label) { return '<div class="stat"><b>' + value + '</b>' + label + '</div>'; }
  function or(v, unit) { return v === null ? '–' : v + (unit || ''); }

  var MARK_NAMES = { '.': 'dấu chấm', ',': 'dấu phẩy', '?': 'dấu hỏi chấm', '!': 'dấu chấm than', ';': 'dấu chấm phẩy' };

  // weak: names of the weak letters and marks; stages: [{ name, done, all }].
  function render(box, p, weak, stages) {
    var days = lastDays(p, SHOW_DAYS), week = days.slice(-7), html = '';
    var sum = { ms: 0, typeMs: 0, right: 0, wrong: 0 }, active = 0;
    week.forEach(function (d) {
      if (!d.raw) return;
      active++;
      Object.keys(sum).forEach(function (k) { sum[k] += d.raw[k]; });
    });
    var n = numbers(sum), any = days.some(function (d) { return d.raw; });
    if (!any) {
      html += '<div class="card"><p class="free-text">Chưa có số liệu trong 14 ngày qua. Bé luyện xong một bài là số liệu hiện ở đây.</p></div>';
    } else {
      html += '<div class="card"><h3>7 ngày qua</h3><div class="stats">' + tile(active + '/7', 'ngày có luyện') + tile(n.minutes, 'phút luyện') +
        tile(or(n.accuracy, '%'), 'gõ đúng') + tile(or(n.speed), 'phím / phút') + '</div></div>';
      var most = function (f) { return Math.max.apply(null, days.map(function (d) { return d.n ? d.n[f] || 0 : 0; })); };
      var least = Math.min.apply(null, days.map(function (d) { return d.n && d.n.accuracy !== null ? d.n.accuracy : 100; }));
      html += '<div class="charts">' +
        card('Số phút luyện mỗi ngày', chart(days, 'minutes', 'phút', 'bar', 0, niceTop(most('minutes'), [10, 20, 30, 40, 60, 80, 100]))) +
        card('Gõ đúng (%)', chart(days, 'accuracy', '%', 'line', least < 50 ? 0 : 50, 100)) +
        card('Tốc độ (phím / phút)', chart(days, 'speed', 'phím / phút', 'line', 0, niceTop(most('speed'), [40, 60, 80, 100, 160, 200, 300]))) +
        '</div>';
    }
    html += '<div class="card"><h3>Chữ và dấu hay sai</h3><p class="missed">' + (weak.length
      ? weak.map(function (u) { return '<span>' + (MARK_NAMES[u] || u) + '</span>'; }).join('') +
        '</p><p class="note">Luyện tự do sẽ cho bé gặp lại nhiều hơn (trừ dấu câu).</p>'
      : 'Hiện chưa có chữ hay dấu nào bé hay sai.</p>') + '</div>';
    html += '<div class="card"><h3>Đã học</h3>' + stages.map(function (s) {
      return '<div class="learned"><span>' + s.name + '</span><i><u style="width:' + 100 * s.done / s.all + '%"></u></i><b>' +
        s.done + '/' + s.all + ' bài</b></div>';
    }).join('') + '</div>';
    if (any) {
      html += '<details class="card"><summary>Xem bảng số liệu</summary><table><tr><th>Ngày</th><th>Phút</th><th>Gõ đúng</th><th>Phím / phút</th></tr>' +
        days.filter(function (d) { return d.raw; }).reverse().map(function (d) {
          return '<tr><td>' + d.date + '</td><td>' + d.n.minutes + '</td><td>' + or(d.n.accuracy, '%') + '</td><td>' + or(d.n.speed) + '</td></tr>';
        }).join('') + '</table></details>';
    }
    box.innerHTML = html;
    box.querySelectorAll('.hit').forEach(function (h) {
      var tip = h.closest('.plot').querySelector('.tip-box');
      h.onpointerenter = function () {
        tip.textContent = h.dataset.tip;
        tip.style.left = Math.min(80, Math.max(24, h.dataset.x)) + '%';
        tip.hidden = false;
      };
      h.onpointerleave = function () { tip.hidden = true; };
    });
  }

  return { add: add, render: render, streak: streak, keyOf: keyOf, daysAgo: daysAgo };
})();

if (typeof module !== 'undefined') module.exports = Report;
