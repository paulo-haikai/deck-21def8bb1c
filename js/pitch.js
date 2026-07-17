/* =========================================================
   LUDOTOPIA — Pitch deck (app)
   Navegação, fullscreen, índice, animações
   ========================================================= */
(function () {
  'use strict';

  var deck   = document.getElementById('deck');
  var slides = Array.prototype.slice.call(deck.querySelectorAll('.slide'));
  var dotsEl = document.getElementById('dots');
  var mapEl  = document.getElementById('maplist');
  var mapov  = document.getElementById('mapov');
  var bar    = document.getElementById('progressBar');
  var curEl  = document.getElementById('cur');
  var totEl  = document.getElementById('total');

  var index = 0;
  var total = slides.length;
  var busy  = false;

  totEl.textContent = total;

  /* ---------- stagger: indexa os elementos animados de cada slide ---------- */
  slides.forEach(function (s) {
    s.querySelectorAll('[data-anim]').forEach(function (el, i) {
      el.style.setProperty('--i', i);
    });
  });

  /* ---------- monta dots + índice ---------- */
  slides.forEach(function (s, i) {
    var title = s.dataset.title || 'Slide ' + (i + 1);

    var dot = document.createElement('button');
    dot.className = 'dot-btn';
    dot.setAttribute('aria-label', title);
    dot.innerHTML = '<span class="dot-btn__tip"></span>';
    dot.querySelector('.dot-btn__tip').textContent = title;
    dot.addEventListener('click', function () { go(i); });
    dotsEl.appendChild(dot);

    var li = document.createElement('li');
    li.innerHTML = '<b></b><span></span>';
    li.querySelector('b').textContent = String(i + 1).padStart(2, '0');
    li.querySelector('span').textContent = title;
    li.addEventListener('click', function () { go(i); closeMap(); });
    mapEl.appendChild(li);
  });

  var dotBtns = Array.prototype.slice.call(dotsEl.children);
  var mapItems = Array.prototype.slice.call(mapEl.children);

  /* ---------- contadores animados ---------- */
  function runCounters(slide) {
    slide.querySelectorAll('.count').forEach(function (el) {
      var to = parseInt(el.dataset.to, 10) || 0;
      var dur = 1100;
      var t0 = null;
      function tick(ts) {
        if (!t0) t0 = ts;
        var p = Math.min((ts - t0) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(to * eased).toLocaleString('pt-BR');
        if (p < 1) requestAnimationFrame(tick);
      }
      el.textContent = '0';
      requestAnimationFrame(tick);
    });
  }

  var video = document.getElementById('pitchVideo');

  /* ---------- onda temporal ---------- */
  var warpEl = document.getElementById('warp');
  function warp() {
    warpEl.classList.remove('is-on');
    void warpEl.offsetWidth; // reinicia a animação
    warpEl.classList.add('is-on');
  }

  /* ---------- navegação ---------- */
  function go(n) {
    if (busy) return;
    n = Math.max(0, Math.min(total - 1, n));
    if (n === index && slides[n].classList.contains('is-active')) return;

    busy = true;
    setTimeout(function () { busy = false; }, 380);

    // direção da viagem no tempo
    var indo = n > index;
    deck.classList.toggle('dir-next', indo);
    deck.classList.toggle('dir-prev', !indo);
    deck.classList.add('is-warping');
    setTimeout(function () { deck.classList.remove('is-warping'); }, 620);
    warp();

    slides.forEach(function (s, i) {
      s.classList.remove('is-active', 'is-past');
      if (i < n) s.classList.add('is-past');
    });

    index = n;
    var active = slides[index];

    // parte de longe e desfocado, depois "aterrissa" no tempo
    active.classList.add('is-entering');
    void active.offsetWidth;
    active.classList.remove('is-entering');

    active.classList.add('is-active');
    active.scrollTop = 0;

    dotBtns.forEach(function (d, i) { d.classList.toggle('is-on', i === index); });
    mapItems.forEach(function (m, i) { m.classList.toggle('is-on', i === index); });

    // sair do slide do vídeo pausa a reprodução (senão o áudio segue tocando)
    if (video && !active.contains(video)) {
      video.pause();
      video.currentTime = 0;
    }

    curEl.textContent = index + 1;
    bar.style.width = ((index + 1) / total * 100) + '%';
    // qualquer slide de fundo escuro inverte o chrome (logo, setas, dots)
    document.body.classList.toggle('is-dark', active.matches('.slide--dark, .slide--future'));

    setTimeout(function () { runCounters(active); }, 260);

    if (history.replaceState) history.replaceState(null, '', '#' + (index + 1));
  }

  function next() { go(index + 1); }
  function prev() { go(index - 1); }

  document.querySelectorAll('[data-goto]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      go(parseInt(el.dataset.goto, 10) || 0);
    });
  });

  /* ---------- lightbox ---------- */
  var lb      = document.getElementById('lb');
  var lbImg   = document.getElementById('lbImg');
  var lbTitle = document.getElementById('lbTitle');
  var lbSub   = document.getElementById('lbSub');
  // qualquer figura com data-full é ampliável
  var zooms   = Array.prototype.slice.call(document.querySelectorAll('[data-full]'));
  var lbAt    = 0;

  function showLb(i) {
    lbAt = (i + zooms.length) % zooms.length;
    var f = zooms[lbAt];
    lbImg.src = f.dataset.full;
    lbImg.alt = f.dataset.t || '';
    lbTitle.textContent = f.dataset.t || '';
    lbSub.textContent = f.dataset.s || '';
    lb.hidden = false;
  }
  function closeLb() { lb.hidden = true; }

  zooms.forEach(function (f, i) {
    f.addEventListener('click', function () { showLb(i); });
  });

  document.getElementById('lbClose').addEventListener('click', closeLb);
  document.getElementById('lbPrev').addEventListener('click', function (e) {
    e.stopPropagation(); showLb(lbAt - 1);
  });
  document.getElementById('lbNext').addEventListener('click', function (e) {
    e.stopPropagation(); showLb(lbAt + 1);
  });
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });

  /* ---------- índice ---------- */
  function openMap()  { mapov.hidden = false; }
  function closeMap() { mapov.hidden = true; }
  function toggleMap() { mapov.hidden ? openMap() : closeMap(); }

  document.getElementById('mapBtn').addEventListener('click', toggleMap);
  mapov.addEventListener('click', function (e) { if (e.target === mapov) closeMap(); });

  /* ---------- fullscreen ---------- */
  var fsBtn = document.getElementById('fsBtn');

  function toast(msg) {
    var t = document.getElementById('toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'toast';
      t.className = 'toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(t._h);
    t._h = setTimeout(function () { t.classList.remove('is-on'); }, 3200);
  }

  function toggleFs() {
    if (!document.fullscreenElement) {
      var p;
      try {
        p = document.documentElement.requestFullscreen();
      } catch (e) {
        toast('Tela cheia bloqueada pelo navegador. Use F11.');
        return;
      }
      // Alguns contextos (aba sob depurador/extensão) negam a API.
      // Nesses casos o F11 do navegador continua funcionando.
      if (p && p.catch) p.catch(function () {
        toast('Tela cheia bloqueada pelo navegador. Use F11.');
      });
    } else {
      document.exitFullscreen();
    }
  }
  fsBtn.addEventListener('click', toggleFs);

  document.addEventListener('fullscreenchange', function () {
    fsBtn.title = document.fullscreenElement ? 'Sair da tela cheia (F)' : 'Tela cheia (F)';
  });

  /* ---------- teclado ---------- */
  document.addEventListener('keydown', function (e) {
    var k = e.key;

    // Lightbox aberto: as setas percorrem imagens, não slides
    if (!lb.hidden) {
      if (k === 'Escape') closeLb();
      else if (k === 'ArrowRight') showLb(lbAt + 1);
      else if (k === 'ArrowLeft') showLb(lbAt - 1);
      e.preventDefault();
      return;
    }

    if (k === 'Escape' && !mapov.hidden) { closeMap(); return; }

    if (k === 'ArrowRight' || k === 'PageDown' || k === ' ' || k === 'Enter') {
      e.preventDefault(); next();
    } else if (k === 'ArrowLeft' || k === 'PageUp' || k === 'Backspace') {
      e.preventDefault(); prev();
    } else if (k === 'Home') {
      e.preventDefault(); go(0);
    } else if (k === 'End') {
      e.preventDefault(); go(total - 1);
    } else if (k === 'f' || k === 'F') {
      toggleFs();
    } else if (k === 'g' || k === 'G') {
      toggleMap();
    } else if ((k === 'p' || k === 'P') && video && slides[index].contains(video)) {
      e.preventDefault();
      video.paused ? video.play() : video.pause();
    } else if (/^[0-9]$/.test(k)) {
      var n = k === '0' ? 9 : parseInt(k, 10) - 1;
      if (n < total) go(n);
    }
  });

  /* ---------- roda do mouse ---------- */
  var wheelLock = false;
  deck.addEventListener('wheel', function (e) {
    if (!lb.hidden) return;
    var s = slides[index];
    // se o slide tem scroll interno (telas baixas), deixa rolar antes de trocar
    if (s.scrollHeight > s.clientHeight + 4) {
      var atTop = s.scrollTop <= 0;
      var atBottom = s.scrollTop + s.clientHeight >= s.scrollHeight - 4;
      if (!(atTop && e.deltaY < 0) && !(atBottom && e.deltaY > 0)) return;
    }
    if (wheelLock) return;
    if (Math.abs(e.deltaY) < 18) return;
    wheelLock = true;
    setTimeout(function () { wheelLock = false; }, 700);
    e.deltaY > 0 ? next() : prev();
  }, { passive: true });

  /* ---------- swipe (touch / trackpad em notebook touch) ---------- */
  var x0 = null, y0 = null;
  deck.addEventListener('touchstart', function (e) {
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
  }, { passive: true });
  deck.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0;
    var dy = e.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) dx < 0 ? next() : prev();
    x0 = y0 = null;
  }, { passive: true });

  /* ---------- start ---------- */
  var fromHash = parseInt((location.hash || '').replace('#', ''), 10);
  go(fromHash >= 1 && fromHash <= total ? fromHash - 1 : 0);
})();
