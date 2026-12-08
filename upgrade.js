(function () {
  'use strict';
  var d = document, rm = matchMedia('(prefers-reduced-motion: reduce)').matches, $ = function (s, r) { return (r || d).querySelector(s); };
  // ---------- glossy bubbles ----------
  var bw = d.createElement('div'); bw.id = 'bubs'; bw.setAttribute('aria-hidden', 'true'); d.body.appendChild(bw);
  function bub(x, s, dur, delay) {
    var b = d.createElement('i'); b.className = 'bub';
    b.style.cssText = 'left:' + x + '%;width:' + s + 'px;height:' + s + 'px;animation-duration:' + dur + 's;animation-delay:' + (delay || 0) + 's;--dx:' + (Math.random() * 60 - 30) + 'px';
    bw.appendChild(b); setTimeout(function () { b.remove(); }, (dur + (delay < 0 ? 0 : delay || 0)) * 1000);
  }
  if (!rm) {
    for (var i = 0; i < 9; i++) bub(Math.random() * 96, 16 + Math.random() * 54, 18 + Math.random() * 14, -Math.random() * 18);
    setInterval(function () { if (!d.hidden && bw.children.length < 14) bub(Math.random() * 96, 14 + Math.random() * 50, 16 + Math.random() * 14); }, 2600);
  }
  // ---------- avatar: double tap = glass break, hold = big picture ----------
  var av = $('.avf'), big = null, bigT = 0;
  function closeBig() {
    if (!big) return; var b = big; big = null; clearTimeout(bigT); b.classList.remove('in'); setTimeout(function () { b.remove(); }, 320);
  }
  function openBig() {
    if (big) return; var r = av.getBoundingClientRect();
    big = d.createElement('div'); big.id = 'avbig'; big.setAttribute('role', 'dialog'); big.setAttribute('aria-label', 'Avatar picture');
    var im = new Image(); im.src = 'avatar-full.webp'; im.alt = 'Full avatar picture'; big.appendChild(im); d.body.appendChild(big);
    requestAnimationFrame(function () {
      big.classList.add('in'); var f = im.getBoundingClientRect();
      if (!rm && f.width) im.animate([{ transform: 'translate(' + (r.left + r.width / 2 - f.left - f.width / 2) + 'px,' + (r.top + r.height / 2 - f.top - f.height / 2) + 'px) scale(' + (r.width / f.width) + ')', opacity: .3 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' });
    });
    big.addEventListener('click', closeBig); bigT = setTimeout(closeBig, 4000);
  }
  function crack(x, y, w, h) {
    var NS = 'http://www.w3.org/2000/svg', s = d.createElementNS(NS, 'svg'); s.setAttribute('class', 'crk'); s.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    for (var k = 0; k < 9; k++) {
      var a = k / 9 * 6.283 + Math.random() * .5, px = x, py = y, dd = 'M' + x + ' ' + y, len = 28 + Math.random() * 60;
      for (var j = 0; j < 4; j++) { a += (Math.random() - .5) * .6; px += Math.cos(a) * len / 2; py += Math.sin(a) * len / 2; dd += 'L' + px.toFixed(1) + ' ' + py.toFixed(1); }
      var p = d.createElementNS(NS, 'path'); p.setAttribute('d', dd); s.appendChild(p);
      if (!rm) p.animate([{ strokeDasharray: '200', strokeDashoffset: 200 }, { strokeDashoffset: 0 }], { duration: 260, fill: 'both' });
    }
    return s;
  }
  if (av) {
    var wrap = av.parentNode, lastTap = 0, held = false, ht = 0, sx = 0, sy = 0;
    wrap.style.position = wrap.style.position || 'relative';
    av.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    av.addEventListener('pointerdown', function (e) {
      held = false; sx = e.clientX; sy = e.clientY; clearTimeout(ht);
      ht = setTimeout(function () { held = true; openBig(); }, 520);
    });
    av.addEventListener('pointermove', function (e) { if (Math.hypot(e.clientX - sx, e.clientY - sy) > 12) clearTimeout(ht); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { av.addEventListener(n, function () { clearTimeout(ht); }); });
    av.addEventListener('pointerup', function (e) {
      if (held) return; var now = Date.now();
      if (now - lastTap < 340) {
        lastTap = 0; var r = av.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, c = crack(x, y, r.width, r.height);
        av.appendChild(c); if (getComputedStyle(av).position === 'static') av.style.position = 'relative';
        for (var n = 0; n < 8 && !rm; n++) {
          var sh = d.createElement('i'); sh.className = 'shard'; var sz = 14 + Math.random() * 22, an = n / 8 * 6.283 + Math.random() * .6;
          sh.style.cssText = 'left:' + (x - sz / 2) + 'px;top:' + (y - sz / 2) + 'px;width:' + sz + 'px;height:' + sz + 'px;clip-path:polygon(50% 0,100% 80%,10% 100%)';
          av.appendChild(sh);
          sh.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 0 }, { opacity: 1, offset: .15 }, { transform: 'translate(' + Math.cos(an) * 70 + 'px,' + (Math.sin(an) * 70 + 30) + 'px) rotate(' + (Math.random() * 360) + 'deg)', opacity: 0 }], { duration: 900, delay: 200, easing: 'ease-out', fill: 'both' }).onfinish = (function (el) { return function () { el.remove(); }; })(sh);
        }
        setTimeout(function () { c.remove(); }, 1300);
      } else lastTap = now;
    });
    av.addEventListener('click', function (e) { if (held) { e.preventDefault(); e.stopPropagation(); } }, true);
  }
  var sy0 = scrollY; addEventListener('scroll', function () { if (Math.abs(scrollY - sy0) > 30) { closeBig(); collapse(); sy0 = scrollY; } }, { passive: true });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeBig(); collapse(); } });
  // ---------- music player ----------
  var T = [], mp, au, aura, cur = 0, bi = 0, lastI = -1, userPaused = false;
  function fmt(s) { s = Math.max(0, s | 0); return (s / 60 | 0) + ':' + ('0' + s % 60).slice(-2); }
  function collapse() { if (mp) mp.classList.remove('open'); }
  function load(i) {
    cur = i; bi = 0; lastI = -1; var t = T[i]; au.src = t.file;
    $('img', mp).src = t.cover; $('.tx b', mp).textContent = t.title; $('.tx small', mp).textContent = t.sub || ('Track ' + (i + 1) + ' of ' + T.length);
    mp.style.setProperty('--rgb', t.rgb); aura.style.background = 'radial-gradient(circle at 78% 12%,rgba(' + t.rgb + ',.55),transparent 60%),radial-gradient(circle at 15% 90%,rgba(' + t.rgb + ',.35),transparent 55%)';
  }
  function play() { var p = au.play(); if (p && p.catch) p.catch(function () { mp.classList.remove('on'); }); }
  function step(dir) {
    if (dir < 0 && (au.currentTime > 3 || cur === 0)) { au.currentTime = 0; bi = 0; return; }
    if (cur + dir < 0 || cur + dir >= T.length) return; load(cur + dir); play();
  }
  function frame() {
    var t = au.currentTime, B = T[cur].beats || [], k = 0, rich = T[cur].rich;
    if (B.length) {
      while (bi + 1 < B.length && B[bi + 1] <= t) bi++; while (bi > 0 && B[bi] > t) bi--;
      if (t >= B[bi]) k = Math.exp(-(t - B[bi]) / (rich ? .3 : .22));
      if (bi !== lastI) { lastI = bi; if (rich && bi % 4 === 0 && !rm) { for (var j = 0; j < 4; j++) bub(55 + Math.random() * 42, 20 + Math.random() * 30, 7 + Math.random() * 4); var st = d.createElement('i'); st.className = 'streak'; d.body.appendChild(st); setTimeout(function () { st.remove(); }, 1300); } }
    }
    mp.style.setProperty('--b', k.toFixed(3)); aura.style.opacity = ((rich ? .1 : .06) + k * (rich ? .3 : .17)).toFixed(3);
    var du = au.duration || 1; $('.bar u', mp).style.width = (t / du * 100) + '%'; var m = mp.querySelectorAll('.tm em'); m[0].textContent = fmt(t); m[1].textContent = fmt(du);
    if (!au.paused) requestAnimationFrame(frame);
  }
  function init(list) {
    T = list.filter(function (t) { return t.file; }); if (!T.length) return;
    aura = d.createElement('div'); aura.id = 'aura'; aura.setAttribute('aria-hidden', 'true'); d.body.appendChild(aura);
    mp = d.createElement('div'); mp.id = 'mp'; mp.setAttribute('role', 'region'); mp.setAttribute('aria-label', 'Music player');
    var ic = function (p) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>'; };
    mp.innerHTML = '<div class="pill" tabindex="0" role="button" aria-label="Play or pause. Press and hold for details."><span class="cv"><img alt=""></span><span class="tx"><b></b><small></small></span><span class="eq" aria-hidden="true"><i></i><i></i><i></i></span></div>' +
      '<div class="ex"><div><span class="bar" role="progressbar" aria-label="Song progress"><u></u></span><span class="tm"><em>0:00</em><em>0:00</em></span><span class="ct">' +
      '<button type="button" data-a="prev" aria-label="Previous song">' + ic('<path d="M6 5v14M19 5v14L9 12z"/>') + '</button>' +
      '<button type="button" class="pp" data-a="pp" aria-label="Play or pause">' + ic('<path class="pl" d="M8 5l11 7-11 7z"/><path class="pa" d="M9 5v14M15 5v14"/>') + '</button>' +
      '<button type="button" data-a="next" aria-label="Next song">' + ic('<path d="M18 5v14M5 5v14l10-7z"/>') + '</button></span></div></div>';
    d.body.appendChild(mp); au = new Audio(); au.preload = 'auto'; au.volume = .6; load(0);
    au.addEventListener('play', function () { mp.classList.add('on'); requestAnimationFrame(frame); });
    au.addEventListener('pause', function () { mp.classList.remove('on'); });
    au.addEventListener('seeked', function () { bi = 0; lastI = -1; frame(); });
    au.addEventListener('ended', function () { if (cur < T.length - 1) { load(cur + 1); play(); } else { mp.classList.remove('on'); } });
    var pill = $('.pill', mp), ht = 0, held = false;
    pill.addEventListener('pointerdown', function () { held = false; ht = setTimeout(function () { held = true; mp.classList.toggle('open'); }, 520); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (n) { pill.addEventListener(n, function () { clearTimeout(ht); }); });
    pill.addEventListener('pointerup', function () { if (!held) { if (au.paused) { userPaused = false; play(); } else { userPaused = true; au.pause(); } } });
    pill.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (au.paused) play(); else au.pause(); } });
    mp.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]'); if (!b) return; var a = b.dataset.a;
      if (a === 'pp') { if (au.paused) { userPaused = false; play(); } else { userPaused = true; au.pause(); } } else step(a === 'next' ? 1 : -1);
    });
    $('.bar', mp).addEventListener('click', function (e) { var r = this.getBoundingClientRect(); if (au.duration) au.currentTime = (e.clientX - r.left) / r.width * au.duration; });
    d.addEventListener('pointerdown', function (e) { if (!mp.contains(e.target)) collapse(); }, true);
    var first = function (e) { if (au.paused && !userPaused && !mp.contains(e.target)) play(); };
    d.addEventListener('pointerdown', first, { once: true, capture: true }); play();
  }
  fetch('playlist.json').then(function (r) { return r.json(); }).then(init).catch(function () {});
})();
