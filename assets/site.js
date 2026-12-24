/* ==========================================================================
   TREXT — site.js
   외부 라이브러리 없이: 리빌, 카운트업, 패럴랙스, 스프링 틸트,
   세그먼트 인디케이터, iOS 시트(드래그 닫기), 무가입 견적 폼.
   ========================================================================== */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ── 테마 ─────────────────────────────────────────────────────────── */
  (function theme() {
    var btn = $('#themeBtn');
    if (!btn) return;
    function current() {
      var t = root.dataset.theme;
      if (t === 'light' || t === 'dark') return t;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    btn.addEventListener('click', function () {
      var next = current() === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      try { localStorage.setItem('trext-theme', next); } catch (e) {}
      btn.setAttribute('aria-label', next === 'dark' ? '라이트 모드로 전환' : '다크 모드로 전환');
    });
  })();

  /* ── 스크롤 진행도 + 내비 ─────────────────────────────────────────── */
  (function scrollUI() {
    var bar = $('#progress span');
    var nav = $('#nav');
    var ticking = false;
    function update() {
      ticking = false;
      var y = window.pageYOffset || root.scrollTop;
      var h = document.documentElement.scrollHeight - window.innerHeight;
      if (bar) bar.style.width = (h > 0 ? Math.min(1, y / h) * 100 : 0) + '%';
      if (nav) nav.classList.toggle('is-scrolled', y > 12);
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  })();

  /* ── 리빌 ─────────────────────────────────────────────────────────── */
  (function reveal() {
    var items = $$('.reveal');
    items.forEach(function (el) {
      var d = el.dataset.delay;
      if (d) el.style.setProperty('--d', d);
    });
    if (!('IntersectionObserver' in window) || reduceMotion.matches) {
      items.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  })();

  /* ── 카운트업 ─────────────────────────────────────────────────────── */
  (function countUp() {
    var nums = $$('[data-count]');
    if (!nums.length) return;
    function paint(el, value) {
      var dec = parseInt(el.dataset.decimals || '0', 10);
      var suffix = el.dataset.suffix || '';
      el.textContent = value.toFixed(dec) + suffix;
    }
    nums.forEach(function (el) { el._target = parseFloat(el.dataset.count); });
    if (!('IntersectionObserver' in window) || reduceMotion.matches) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting || e.target._done) return;
        var el = e.target, target = el._target, start = null, dur = 1300;
        el._done = true;
        paint(el, 0);
        function step(ts) {
          if (start === null) start = ts;
          var p = Math.min(1, (ts - start) / dur);
          var eased = 1 - Math.pow(1 - p, 4);
          paint(el, target * eased);
          if (p < 1) requestAnimationFrame(step);
          else paint(el, target);
        }
        requestAnimationFrame(step);
        io.unobserve(el);
      });
    }, { threshold: 0.6 });
    nums.forEach(function (el) { io.observe(el); });
  })();

  /* ── 패럴랙스 ─────────────────────────────────────────────────────── */
  (function parallax() {
    var layers = $$('[data-parallax]');
    if (!layers.length || reduceMotion.matches) return;
    var raf = 0;
    function frame() {
      raf = 0;
      var vh = window.innerHeight;
      layers.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        var f = parseFloat(el.dataset.parallax) || 0;
        var delta = (r.top + r.height / 2) - vh / 2;
        var y = -delta * f;
        el.style.transform = 'translate3d(0,' + y.toFixed(2) + 'px,0)';
      });
    }
    function onScroll() { if (!raf) raf = requestAnimationFrame(frame); }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    frame();
  })();

  /* ── 스프링 틸트 ──────────────────────────────────────────────────── */
  (function tilt() {
    if (reduceMotion.matches) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    $$('.tilt, #heroStage').forEach(function (el) {
      var strength = el.id === 'heroStage' ? 3.2 : 4.2;
      var rect = null;
      function enter() { rect = el.getBoundingClientRect(); el.classList.add('tilting'); }
      function move(e) {
        if (!rect) enter();
        var px = (e.clientX - rect.left) / rect.width - 0.5;
        var py = (e.clientY - rect.top) / rect.height - 0.5;
        var rx = (-py * strength).toFixed(2);
        var ry = (px * strength).toFixed(2);
        el.style.transform = 'perspective(1000px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) translateZ(0)';
      }
      function leave() {
        el.classList.remove('tilting');
        el.style.transform = '';
        rect = null;
      }
      el.addEventListener('pointerenter', enter);
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerleave', leave);
    });
  })();

  /* ── 세그먼트 컨트롤 ──────────────────────────────────────────────── */
  (function segmented() {
    var seg = $('#seg');
    if (!seg) return;
    var ind = $('.seg-ind', seg);
    var btns = $$('button', seg);
    var active = btns[0];
    function place(btn, animate) {
      if (!ind) return;
      if (!animate) ind.style.transition = 'none';
      ind.style.width = btn.offsetWidth + 'px';
      ind.style.transform = 'translate3d(' + btn.offsetLeft + 'px,0,0)';
      if (!animate) requestAnimationFrame(function () { ind.style.transition = ''; });
    }
    function select(btn) {
      active = btn;
      btns.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      place(btn, true);
      filter(btn.dataset.filter);
    }
    btns.forEach(function (b) {
      b.addEventListener('click', function () { select(b); });
      b.addEventListener('keydown', function (e) {
        var i = btns.indexOf(b), n = null;
        if (e.key === 'ArrowRight') n = btns[(i + 1) % btns.length];
        if (e.key === 'ArrowLeft') n = btns[(i - 1 + btns.length) % btns.length];
        if (n) { e.preventDefault(); n.focus(); select(n); }
      });
    });

    var cards = $$('#workGrid .work');
    function filter(cat) {
      cards.forEach(function (card) {
        var cats = (card.dataset.cat || '').split(' ');
        var show = cat === 'all' || cats.indexOf(cat) !== -1;
        if (show) {
          card.classList.remove('is-hidden');
          card.classList.add('in');
        } else {
          card.classList.add('is-hidden');
        }
      });
    }
    function init() { place(active, false); filter('all'); }
    init();
    window.addEventListener('resize', function () { place(active, false); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { place(active, false); });
  })();

  /* ── 작업 상세 시트 ───────────────────────────────────────────────── */
  var WORKS = {
    ep18: {
      title: '제일 짧은 길로 갔는데 0.2초 늦었습니다',
      tags: ['3D', '숏폼', '29.5초'],
      yt: 'W-0QrmwNNOU', poster: 'assets/ep18-v.jpg',
      desc: '공을 굴리면 곧은 길보다 휘어진 길이 먼저 도착합니다. 말로 하면 안 믿으실 것 같아서 두 길을 우주에 나란히 놓고 같이 굴렸습니다. 별을 여러 겹으로 깔아서 카메라가 움직일 때 깊이가 보이게 했습니다.',
      facts: [['길이', '29.5초'], ['만든 것', '대본, 3D, 편집']]
    },
    ep19: {
      title: '23명만 모여도 생일이 겹칠 확률 50.7%',
      tags: ['숏폼', '확률', '29.7초'],
      yt: 'yQJY3Dn634c', poster: 'assets/hero-ep19.jpg',
      desc: '숫자를 어디서 가져오지 않고 직접 계산했습니다. 달마다 태어나는 사람 수가 다르니까 실제 출생 자료로도 다시 돌려 봤는데 거의 같게 나왔습니다. 숫자를 먼저 보여드리고 이유는 뒤에서 풀었습니다.',
      facts: [['길이', '29.7초'], ['계산한 값', '50.7297%']]
    },
    ep17: {
      title: '잔잔하던 물이 갑자기 흐트러지는 이유',
      tags: ['숏폼', '과학', '32.3초'],
      yt: 'KBz5MgzmXdc', poster: 'assets/ep17-v.jpg',
      desc: '어려운 방정식이 나오는 주제라 수식은 세 장면만 넣고 나머지는 물이 움직이는 그림으로 보여드렸습니다. 직접 만든 소재와 누구나 써도 되는 소재만 썼습니다.',
      facts: [['길이', '32.3초'], ['수식', '세 장면']]
    },
    delivery: {
      title: '무료배달이 진짜 공짜가 아닌 이유',
      tags: ['3D', '숏폼'],
      yt: '0oAdE3h3r_k', poster: 'assets/delivery-v.jpg',
      desc: '배달비가 메뉴값으로 옮겨 간다는 이야기입니다. 말로 하면 길어서 오토바이, 가게, 저울을 3D로 만들어 놓고 돈이 어디로 가는지 보여드렸습니다. 어려운 제도나 요금 설명이 필요하시면 이런 식으로 만들 수 있습니다.',
      facts: [['크기', '세로 1080×1920'], ['소재', '3D로 직접 만듦']]
    },
    banner: {
      title: '건물 외벽에서 풀려 내려오는 현수막',
      tags: ['3D 옥외광고', '사진 합성'],
      desc: '실제 건물 사진 위에, 말려 있던 현수막이 아래로 풀려 내려오는 장면을 얹었습니다. 시안을 스무 번째까지 고치면서 각도와 하늘, 조명을 맞췄습니다. 의뢰하신 분 요청으로 이름과 완성본은 밝히지 않습니다.',
      facts: [['방식', '건물 사진에 합성'], ['시안', '20번째까지']]
    },
    site: {
      title: '지금 보고 계신 이 사이트',
      tags: ['웹', '홈페이지'],
      desc: '남이 만든 부품을 쓰지 않고 만들어서 바깥 서비스가 바뀌어도 깨지지 않습니다. 메일 앱이 없는 분은 견적 내용을 복사해서 보내실 수 있습니다. 서버비는 들지 않습니다.',
      facts: [['화면', '휴대폰, 태블릿, 컴퓨터'], ['서버비', '없음']]
    }
  };

  (function sheet() {
    var rootEl = $('#sheetRoot');
    var sheet = $('#sheet');
    var body = $('#sheetBody');
    var closeBtn = $('#sheetClose');
    var grab = $('#sheetGrab');
    if (!rootEl) return;
    var lastTrigger = null;
    var prevOverflow = '';

    function build(id) {
      var d = WORKS[id];
      if (!d) return;
      var html = '';
      html += '<h2 class="sheet-title" id="sheetTitle">' + d.title + '</h2>';
      html += '<div class="sheet-meta">' + d.tags.map(function (t) { return '<span>' + t + '</span>'; }).join('') + '</div>';
      if (d.yt) {
        html += '<div class="sheet-media" data-yt="' + d.yt + '">' +
          '<button type="button" class="sheet-play" aria-label="' + d.title.replace(/"/g, '') + ' 재생">' +
          '<img src="' + d.poster + '" alt="" width="720" height="1280">' +
          '<span class="sheet-play-btn" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8.4 5.6 18.6 12 8.4 18.4Z"/></svg></span>' +
          '<span class="sheet-play-txt">눌러서 재생</span></button></div>';
      }
      html += '<p class="sheet-desc">' + d.desc + '</p>';
      html += '<dl class="sheet-facts">' + d.facts.map(function (f) {
        return '<div><dt>' + f[0] + '</dt><dd>' + f[1] + '</dd></div>';
      }).join('') + '</dl>';
      html += '<div class="sheet-actions">';
      if (d.yt) {
        html += '<a class="btn" href="https://www.youtube.com/shorts/' + d.yt + '" target="_blank" rel="noopener">유튜브에서 보기</a>';
      }
      html += '<a class="btn btn-ghost" href="#quote" data-close>이런 작업 견적 받기</a>';
      html += '</div>';
      body.innerHTML = html;
      body.scrollTop = 0;
    }

    function open(id, trigger) {
      build(id);
      lastTrigger = trigger || null;
      prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      rootEl.hidden = false;
      void rootEl.offsetWidth;
      requestAnimationFrame(function () {
        rootEl.classList.add('open');
        closeBtn.focus({ preventScroll: true });
      });
    }

    function close() {
      if (rootEl.hidden) return;
      rootEl.classList.remove('open');
      document.body.style.overflow = prevOverflow;
      var f = $('iframe', body);
      if (f) f.removeAttribute('src');
      window.setTimeout(function () {
        if (!rootEl.classList.contains('open')) {
          rootEl.hidden = true;
          body.innerHTML = '';
        }
      }, reduceMotion.matches ? 0 : 620);
      if (lastTrigger && lastTrigger.focus) lastTrigger.focus({ preventScroll: true });
    }

    body.addEventListener('click', function (e) {
      var cta = e.target.closest && e.target.closest('[data-close]');
      if (cta && cta.tagName === 'A') {
        e.preventDefault();
        var href = cta.getAttribute('href') || '';
        close();
        if (href.charAt(0) === '#') {
          var target = document.querySelector(href);
          if (target) window.setTimeout(function () {
            target.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
          }, reduceMotion.matches ? 0 : 300);
        }
        return;
      }
      var btn = e.target.closest && e.target.closest('.sheet-play');
      if (!btn) return;
      var wrap = btn.parentNode;
      var id = wrap.getAttribute('data-yt');
      if (!id) return;
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&playsinline=1&modestbranding=1';
      f.title = 'TREXT 작업 영상';
      f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      f.allowFullscreen = true;
      wrap.classList.add('playing');
      wrap.innerHTML = '';
      wrap.appendChild(f);
    });

    $$('#workGrid .work').forEach(function (card) {
      card.addEventListener('click', function () { open(card.dataset.work, card); });
    });
    closeBtn.addEventListener('click', function (e) { e.preventDefault(); close(); });
    $$('[data-close]', rootEl).forEach(function (el) {
      if (body.contains(el) && el.tagName === 'A') return;
      el.addEventListener('click', function (e) { e.preventDefault(); close(); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !rootEl.hidden) close();
    });

    /* 드래그로 닫기 */
    if (grab) {
      var startY = 0, dy = 0, dragging = false;
      grab.addEventListener('pointerdown', function (e) {
        dragging = true; startY = e.clientY; dy = 0;
        sheet.classList.add('dragging');
        grab.setPointerCapture(e.pointerId);
      });
      grab.addEventListener('pointermove', function (e) {
        if (!dragging) return;
        dy = Math.max(0, e.clientY - startY);
        sheet.style.transform = 'translate3d(0,' + dy + 'px,0)';
      });
      function end() {
        if (!dragging) return;
        dragging = false;
        sheet.classList.remove('dragging');
        sheet.style.transform = '';
        if (dy > 120) close();
      }
      grab.addEventListener('pointerup', end);
      grab.addEventListener('pointercancel', end);
    }
  })();

  /* ── 무가입 견적 폼 ───────────────────────────────────────────────── */
  (function quote() {
    var form = $('#quoteForm');
    if (!form) return;
    var kindWrap = $('#kindPills');
    var pills = $$('.pill', kindWrap);
    var kind = pills.length ? pills[0].dataset.kind : '웹, 앱, 업무 자동화';
    var fName = $('#fName'), fEmail = $('#fEmail'), fBrief = $('#fBrief'),
        fDue = $('#fDue'), fBudget = $('#fBudget'), fRef = $('#fRef');
    var err = $('#formErr');
    var pvTitle = $('#pvTitle'), pvName = $('#pvName'), pvEmail = $('#pvEmail'),
        pvDue = $('#pvDue'), pvBudget = $('#pvBudget'), pvBrief = $('#pvBrief');

    function fmtDate(v) {
      if (!v) return '—';
      var d = new Date(v + 'T00:00:00');
      if (isNaN(d)) return v;
      return d.getFullYear() + '. ' + (d.getMonth() + 1) + '. ' + d.getDate() + '.';
    }
    function sync() {
      pvTitle.textContent = kind;
      pvName.textContent = fName.value.trim() || '—';
      pvEmail.textContent = fEmail.value.trim() || '—';
      pvDue.textContent = fmtDate(fDue.value);
      pvBudget.textContent = fBudget.value;
      pvBrief.textContent = fBrief.value.trim() || '필요하신 걸 적으시면 여기에 보입니다.';
    }
    pills.forEach(function (p) {
      p.addEventListener('click', function () {
        pills.forEach(function (x) { x.setAttribute('aria-pressed', x === p ? 'true' : 'false'); });
        kind = p.dataset.kind;
        sync();
      });
    });
    [fName, fEmail, fBrief, fDue, fBudget, fRef].forEach(function (el) {
      el.addEventListener('input', sync);
      el.addEventListener('change', sync);
    });

    function message() {
      var lines = [
        'TREXT 견적 요청',
        '',
        '작업 종류: ' + kind,
        '이름/상호: ' + (fName.value.trim() || '(미기재)'),
        '회신 이메일: ' + fEmail.value.trim(),
        '언제까지: ' + (fDue.value || '미정'),
        '예산: ' + fBudget.value
      ];
      if (fRef.value.trim()) lines.push('참고 링크: ' + fRef.value.trim());
      lines.push('', '[필요하신 것]', fBrief.value.trim() || '(미기재)');
      return lines.join('\n');
    }
    function validate() {
      var ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(fEmail.value.trim());
      fEmail.classList.toggle('invalid', !ok);
      err.hidden = ok;
      if (!ok) fEmail.focus();
      return ok;
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate()) return;
      var subject = '[TREXT 견적] ' + kind + ', ' + (fName.value.trim() || '문의');
      window.location.href = 'mailto:trext.official@gmail.com?subject=' +
        encodeURIComponent(subject) + '&body=' + encodeURIComponent(message());
    });
    fEmail.addEventListener('input', function () {
      if (fEmail.classList.contains('invalid') && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(fEmail.value.trim())) {
        fEmail.classList.remove('invalid'); err.hidden = true;
      }
    });

    var copyBtn = $('#copyBtn');
    copyBtn.addEventListener('click', function () {
      if (!validate()) return;
      var text = message();
      var done = function () {
        var old = copyBtn.textContent;
        copyBtn.textContent = '복사됨';
        copyBtn.disabled = true;
        window.setTimeout(function () { copyBtn.textContent = old; copyBtn.disabled = false; }, 1500);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, fallback);
      } else {
        fallback();
      }
      function fallback() {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); done(); } catch (e) {}
        document.body.removeChild(ta);
      }
    });

    sync();
  })();

  /* ── 이미지 폴백 ──────────────────────────────────────────────────── */
  (function imgFallback() {
    $$('img[src*=".jpg"]').forEach(function (img) {
      img.addEventListener('error', function () {
        img.style.visibility = 'hidden';
      });
    });
  })();
})();
