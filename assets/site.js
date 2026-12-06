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
      title: '가장 짧은 길이 0.20초 늦다 · 최속강하곡선',
      tags: ['3D', '숏폼', 'Blender', '29.5초'],
      yt: 'W-0QrmwNNOU', poster: 'assets/ep18-v.jpg',
      desc: '브라운 운동을 닮은 곡선을 4층 별빛 패럴랙스와 3중 성운, 발광 레일 위에 얹어 29.5초 우주 여행으로 만들었습니다. 885프레임을 Blender EEVEE로 렌더링하고, 브랜드 3D 필름에서 쓰는 카메라 이동과 깊이 설계를 축소 적용했습니다. 더빙은 13문장, 음량은 −14.6 LUFS로 맞췄습니다.',
      facts: [['러닝타임', '29.5초'], ['렌더', '885프레임'], ['카메라', '4층 패럴랠스'], ['음량', '−14.6 LUFS']]
    },
    ep19: {
      title: '23명만 모여도 생일이 겹칠 확률 50.7%',
      tags: ['숏폼', '확률 계산', '13컷', '29.7초'],
      yt: 'yQJY3Dn634c', poster: 'assets/hero-ep19.jpg',
      desc: '확률을 대충 부르지 않고 직접 계산했습니다. P(23)=50.7297%, 미국 월별 출생 분포로 다시 돌려도 50.7586%였습니다. 첫 1초에 숫자를 던지고 결론을 먼저 보여준 뒤 이유를 13컷으로 풀었습니다. 자막·더빙·효과음은 프레임 단위로 맞췄습니다.',
      facts: [['러닝타임', '29.7초'], ['구성', '13컷 · 891프레임'], ['계산값', 'P(23) = 50.7297%'], ['자막', '44px 고정']]
    },
    ep17: {
      title: '물이 언제 무너지는지 · 나비에-스토크스',
      tags: ['숏폼', '과학 해설', '15샷', '32.3초'],
      yt: 'KBz5MgzmXdc', poster: 'assets/ep17-v.jpg',
      desc: '난류를 설명하는 방정식을 수식 카드 3장과 15개 샷으로 쪼개 32.3초에 담았습니다. 44px 자막, −14.3 LUFS, 화면에 쓰인 에셋은 자체 제작과 CC0만 사용해 라이선스 위험이 없습니다.',
      facts: [['러닝타임', '32.3초'], ['구성', '15샷'], ['자막', '44px'], ['음량', '−14.3 LUFS']]
    },
    delivery: {
      title: '무료배달이 진짜 공짜가 아닌 이유',
      tags: ['3D 모션', '숏폼', '자체 모델링'],
      yt: '0oAdE3h3r_k', poster: 'assets/delivery-v.jpg',
      desc: '3D 라이더와 모션 타이포로 풀어낸 3D 설명형 숏폼입니다. 눈에 보이는 그래픽을 직접 모델링·렌더링해 라이선스 걱정 없이 쓸 수 있는 소재로 구성했습니다. 광고·안내 영상에 같은 방식을 그대로 적용할 수 있습니다.',
      facts: [['포맷', '1080×1920'], ['소재', '자체 3D 모델링'], ['구성', '3D 라이더 · 타이포'], ['용도', '브랜드 설명·광고']]
    },
    banner: {
      title: '외벽 현수막 언롤 3D',
      tags: ['3D', 'FOOH', '실사 합성', '고객사 비공개'],
      desc: '실제 건물 외벽 사진 위에 3D 현수막이 원통형으로 말려 있다가 아래로 풀려 내려오는 장면을 합성했습니다. 프리뷰 v20까지 반복하며 카메라 각도, 하늘의 반투명 처리, 스포트라이트 이동을 맞췄습니다. 고객사 요청으로 브랜드와 완성본은 이름을 밝히지 않습니다.',
      facts: [['포맷', '15초 세로'], ['방식', '실사 합성 · 언롤'], ['반복', '프리뷰 v20'], ['공개', '고객사 비공개']]
    },
    site: {
      title: 'TREXT 웹사이트 — 지금 보고 계신 페이지',
      tags: ['웹', '반응형', 'HTML/CSS/JS', 'GitHub Pages'],
      desc: '빌드 도구 없이 직접 작성했습니다. iOS 시트 트랜지션, 스크롤 리빌, 스프링 이징, 세그먼트 인디케이터를 외부 라이브러리 없이 구현했고 prefers-reduced-motion과 키보드 탐색을 지원합니다. GitHub Pages에 정적으로 배포되어 서버 비용이 들지 않습니다.',
      facts: [['제작', 'HTML · CSS · JS'], ['배포', 'GitHub Pages'], ['접근성', 'reduced-motion 대응'], ['라이브러리', '외부 0개']]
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
      html += '<a class="btn btn-ghost" href="#quote" data-close>같은 방식으로 견적 받기</a>';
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
    var kind = pills.length ? pills[0].dataset.kind : '3D · FOOH 옥외광고';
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
      pvBrief.textContent = fBrief.value.trim() || '원하는 결과물을 적어주시면 여기에 정리됩니다.';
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
        '희망 납기: ' + (fDue.value || '미정'),
        '예산: ' + fBudget.value
      ];
      if (fRef.value.trim()) lines.push('참고 링크: ' + fRef.value.trim());
      lines.push('', '[원하는 결과물]', fBrief.value.trim() || '(미기재)');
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
      var subject = '[TREXT 견적] ' + kind + ' — ' + (fName.value.trim() || '문의');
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
