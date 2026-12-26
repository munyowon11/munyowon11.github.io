/* ==========================================================================
   TREXT — site.js
   외부 라이브러리 없이: 테마, 스크롤 진행도·내비, 리빌, 패럴랙스, 스프링 틸트,
   세그먼트 필터, 바텀 시트, 간편 문의 폼(메일 프리필·복사).
   ========================================================================== */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var EMAIL = 'trext.official@gmail.com';
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function copyText(text) {
    return new Promise(function (resolve, reject) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(resolve, function () { fallback(); });
      } else { fallback(); }
      function fallback() {
        try {
          var ta = document.createElement('textarea');
          ta.value = text;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.top = '0';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          var ok = document.execCommand('copy');
          document.body.removeChild(ta);
          if (ok) resolve(); else reject(new Error('copy failed'));
        } catch (e) { reject(e); }
      }
    });
  }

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
      if (y < 140) {
        $$('.nav-links a.is-active').forEach(function (a) { a.classList.remove('is-active'); });
      }
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  })();

  /* ── 스크롤스파이 ─────────────────────────────────────────────────── */
  (function scrollSpy() {
    var links = $$('.nav-links a[data-spy]');
    if (!links.length || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle('is-active', a.dataset.spy === e.target.id); });
      });
    }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });
    ['about', 'work', 'process', 'contact'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) io.observe(el);
    });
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
        if (r.bottom < -240 || r.top > vh + 240) return;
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
      var strength = el.id === 'heroStage' ? 2.6 : 3.6;
      var rect = null;
      function enter() { rect = el.getBoundingClientRect(); el.classList.add('tilting'); }
      function move(e) {
        if (!rect) enter();
        var px = (e.clientX - rect.left) / rect.width - 0.5;
        var py = (e.clientY - rect.top) / rect.height - 0.5;
        var rx = (-py * strength).toFixed(2);
        var ry = (px * strength).toFixed(2);
        el.style.transform = 'perspective(1100px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) translateZ(0)';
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

  /* ── 세그먼트 필터 ────────────────────────────────────────────────── */
  (function segmented() {
    var seg = $('#seg');
    if (!seg) return;
    var ind = $('.seg-ind', seg);
    var btns = $$('button', seg);
    var active = btns[0];
    var cards = $$('#workGrid .work');
    function place(btn, animate) {
      if (!ind) return;
      if (!animate) ind.style.transition = 'none';
      ind.style.width = btn.offsetWidth + 'px';
      ind.style.transform = 'translate3d(' + btn.offsetLeft + 'px,0,0)';
      if (!animate) requestAnimationFrame(function () { ind.style.transition = ''; });
    }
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
    function init() { place(active, false); filter('all'); }
    init();
    window.addEventListener('resize', function () { place(active, false); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { place(active, false); });
  })();

  /* ── 작업 상세 시트 ───────────────────────────────────────────────── */
  var WORKS = {
    capstone: {
      title: '대학 캡스톤 광고 — 3D 옥외광고 아웃소싱',
      tags: ['Blender', '3D 옥외광고', '대학 캡스톤 광고'],
      media: { src: 'assets/work-capstone-3d.jpg', alt: '건물 외벽에 3D 포스터가 펼쳐진 3D 옥외광고 스틸' },
      more: [{ src: 'assets/work-capstone-3d-b.jpg', alt: '건물 외벽 3D 광고의 다른 컷' }],
      desc: '대학 캡스톤 광고 의뢰로 진행한 Blender 3D 아웃소싱 제작입니다. 컨셉 정리부터 모델링, 라이팅, 렌더링, 최종 광고 컷 납품까지 직접 맡았습니다. 실제 건물 외벽 사진 위에 포스터형 3D 오브젝트가 펼쳐지는 장면을 합성해, 지나가는 사람의 시선을 끄는 옥외광고 연출로 완성했습니다. 고객사와 문구는 공개하지 않으며, 이미지는 문구만 블러 처리한 스틸입니다.',
      facts: [['역할', '3D 제작 아웃소싱'], ['도구', 'Blender'], ['범위', '컨셉 → 모델링 → 라이팅 → 렌더링 → 광고 컷'], ['공개', '문구 블러 처리']]
    },
    aura: {
      title: 'AURA — 3D 제품 광고 콘셉트',
      tags: ['Blender', '제품 시각화', '렌더 · 자막 · 사운드'],
      media: { src: 'assets/work-aura.jpg', alt: '블렌더로 렌더링한 유리병 제품 컷' },
      desc: '자체 기획한 3D 제품 광고 콘셉트입니다. 유리병의 굴절과 액체의 반사, 라벨까지 블렌더로 모델링·렌더링하고 자막과 사운드 디자인을 얹었습니다. 제품 사진 한 장 없이 렌더만으로 광고 컷을 만드는 과정을 담았습니다.',
      facts: [['역할', '기획 · 모델링 · 렌더링'], ['도구', 'Blender'], ['구성', '제품 컷 · 자막 · 사운드'], ['방식', '자체 기획 콘셉트']]
    },
    money: {
      title: '구독 누수 계산기 — 앱인토스 미니앱',
      tags: ['앱인토스 미니앱', 'LLM 활용 구현', '3탭'],
      media: { src: 'assets/work-money-check.png', alt: '구독 누수 계산기 화면 — 한 번에 한 항목씩 묻는 카드', portrait: true },
      more: [{ src: 'assets/work-money-check-result.png', alt: '구독 누수 계산기 결과 화면', portrait: true }],
      desc: '로그인도 개인정보 수집도 없이, 한 번에 한 항목씩 묻는 카드로 구독 새는 돈을 정리하는 30초 체크입니다. OTT·음악·멤버십 9종을 "자주 씀 / 가끔 씀 / 거의 안 씀"으로 고르면 월 누수액을 계산합니다. 0% 할부 vs 즉시할인 비교, 시간당 진짜 몸값 계산 탭도 함께 담았습니다.',
      facts: [['플랫폼', '앱인토스 미니앱'], ['구성', '3탭 · 한 번에 한 항목'], ['원칙', '로그인·개인정보 수집 없음'], ['저장', '입력값은 기기에만 저장']]
    },
    trust: {
      title: '무가입 견적 · 계약 링크 (자체 프로토타입)',
      tags: ['웹 프로토타입', 'HTML · CSS · JS', '무가입'],
      desc: '판매자가 링크 하나를 보내면 구매자가 회원가입 없이 견적 확인·조건 합의·계약까지 가는 웹 프로토타입입니다. 폼(form) 대신 링크 하나로 실행까지 붙는 흐름을 실험했고, 조건 합의를 문서처럼 남기는 데 초점을 맞췄습니다. 현재 내부 파일럿 단계이며, 실제 계약에 쓸 수 있게 다듬고 있습니다.',
      facts: [['형태', '웹 프로토타입 (HTML/CSS/JS)'], ['흐름', '링크 → 견적 → 조건 합의 → 계약'], ['포커스', '가입 없는 조건 합의'], ['상태', '내부 파일럿']]
    },
    auto: {
      title: '정기 점검 · 리포트 자동화',
      tags: ['자동화', '스케줄 실행', '요약 보고'],
      desc: '정해진 시각에 상태를 확인하고, 이상이 있으면 다시 확인한 뒤 요약 보고를 남기는 자동화 도구입니다. 스케줄 실행과 로그, 요약을 한 흐름으로 묶어 사람이 매번 들여다보지 않아도 되는 구조로 만들었습니다.',
      facts: [['방식', '스케줄 실행'], ['구성', '상태 확인 · 재확인 · 요약 보고'], ['특징', '실패 지점을 다음 회차에 이어서 확인'], ['형태', '자동화 워크플로']]
    },
    site: {
      title: 'TREXT 공식 사이트 — 지금 보고 계신 페이지',
      tags: ['HTML · CSS · JS', '반응형', 'GitHub Pages'],
      desc: '외부 라이브러리 없이 직접 설계하고 구현했습니다. 플로팅 유리 캡슐 내비게이션, 스크롤 리빌, 아래에서 올라오는 바텀 시트, 라이트·다크 대응, prefers-reduced-motion과 키보드 탐색을 지원합니다. GitHub Pages에 정적으로 배포되어 서버 비용이 들지 않습니다.',
      facts: [['제작', 'HTML · CSS · JS'], ['배포', 'GitHub Pages'], ['외부 라이브러리', '0개'], ['접근성', '키보드 · reduced-motion 대응']]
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
      if (d.media) {
        html += '<div class="sheet-media' + (d.media.portrait ? ' is-portrait' : '') + '"><img src="' + d.media.src + '" alt="' + (d.media.alt || '') + '"></div>';
      }
      if (d.more && d.more.length) {
        html += '<div class="sheet-more">' + d.more.map(function (m) {
          return '<figure' + (m.portrait ? ' class="is-portrait"' : '') + '><img src="' + m.src + '" alt="' + (m.alt || '') + '" loading="lazy"></figure>';
        }).join('') + '</div>';
      }
      html += '<p class="sheet-desc">' + d.desc + '</p>';
      html += '<dl class="sheet-facts">' + d.facts.map(function (f) {
        return '<div><dt>' + f[0] + '</dt><dd>' + f[1] + '</dd></div>';
      }).join('') + '</dl>';
      html += '<div class="sheet-actions">';
      html += '<a class="btn" href="#contact" data-close>이런 작업 문의하기</a>';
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
      }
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

  /* ── 간편 문의 폼 ─────────────────────────────────────────────────── */
  (function contact() {
    var form = $('#contactForm');
    if (!form) return;
    var pills = $$('#typePills .pill');
    var type = pills.length ? pills[0].dataset.type : '3D 광고 · 제품 시각화';
    var fName = $('#cName'), fContact = $('#cContact'), fMsg = $('#cMsg');
    var err = $('#formErr'), status = $('#formStatus');
    var pvType = $('#pvType'), pvName = $('#pvName'), pvContact = $('#pvContact'), pvMsg = $('#pvMsg');

    function sync() {
      pvType.textContent = type;
      pvName.textContent = fName.value.trim() || '—';
      pvContact.textContent = fContact.value.trim() || '—';
      pvMsg.textContent = fMsg.value.trim() || '간단한 내용을 적어 주시면 여기에 정리됩니다.';
    }
    pills.forEach(function (p) {
      p.addEventListener('click', function () {
        pills.forEach(function (x) { x.setAttribute('aria-pressed', x === p ? 'true' : 'false'); });
        type = p.dataset.type;
        sync();
      });
    });
    [fName, fContact, fMsg].forEach(function (el) {
      el.addEventListener('input', function () {
        if (el === fContact && fContact.classList.contains('invalid') && fContact.value.trim().length >= 3) {
          fContact.classList.remove('invalid');
          err.hidden = true;
        }
        if (status.textContent) status.textContent = '';
        sync();
      });
    });

    function message() {
      var lines = [
        'TREXT 문의',
        '',
        '프로젝트 유형: ' + type,
        '이름 / 소속: ' + (fName.value.trim() || '(미기재)'),
        '연락처: ' + fContact.value.trim(),
        '',
        '[간단한 내용]',
        fMsg.value.trim() || '(미기재)'
      ];
      return lines.join('\n');
    }
    function validate() {
      var v = fContact.value.trim();
      var ok = v.length >= 3 && (EMAIL_RE.test(v) || !v.includes('@'));
      fContact.classList.toggle('invalid', !ok);
      err.hidden = ok;
      err.textContent = ok ? '' : (v.includes('@') ? '이메일 주소를 확인해 주세요.' : '연락처(이메일 또는 카톡 ID)를 적어 주세요.');
      if (!ok) fContact.focus();
      return ok;
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate()) return;
      var subject = '[TREXT 문의] ' + type + ' — ' + (fName.value.trim() || '문의');
      status.textContent = '메일 앱을 열었습니다. 열리지 않으면 이메일을 복사해 보내 주세요.';
      window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(message());
    });

    var copyBtn = $('#copyMsgBtn');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        if (!validate()) return;
        copyText(message()).then(function () {
          var old = copyBtn.textContent;
          copyBtn.textContent = '복사됨';
          copyBtn.disabled = true;
          status.textContent = '보낼 내용을 복사했습니다. 이메일이나 메신저에 붙여넣어 보내 주세요.';
          window.setTimeout(function () { copyBtn.textContent = old; copyBtn.disabled = false; }, 1600);
        }, function () {
          status.textContent = '복사가 막혔습니다. 아래 이메일 주소로 직접 보내 주세요.';
        });
      });
    }

    var copyEmailBtn = $('#copyEmailBtn');
    var copyEmailState = $('#copyEmailState');
    if (copyEmailBtn) {
      copyEmailBtn.addEventListener('click', function () {
        copyText(EMAIL).then(function () {
          copyEmailState.textContent = '복사됨';
          window.setTimeout(function () { copyEmailState.textContent = '복사'; }, 1600);
        }, function () {
          copyEmailState.textContent = '복사 실패';
          window.setTimeout(function () { copyEmailState.textContent = '복사'; }, 1600);
        });
      });
    }

    sync();
  })();

  /* ── 이미지 폴백 ──────────────────────────────────────────────────── */
  (function imgFallback() {
    $$('img').forEach(function (img) {
      img.addEventListener('error', function () { img.style.visibility = 'hidden'; });
    });
  })();
})();
