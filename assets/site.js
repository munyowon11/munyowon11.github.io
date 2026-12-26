/* ==========================================================================
   TREXT — site.js
   외부 라이브러리 없이: 테마, 스크롤 진행도·내비, 리빌, 패럴랙스, 스프링 틸트,
   세그먼트 필터, iOS 시트, 간편 문의 폼(메일 프리필·복사).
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
      title: '건물 외벽에 펼쳐지는 3D 포스터',
      tags: ['의뢰받은 작업', '3D 옥외광고'],
      media: { src: 'assets/work-capstone-3d.jpg', alt: '건물 외벽에 3D 포스터가 펼쳐진 옥외광고 화면' },
      more: [{ src: 'assets/work-capstone-3d-b.jpg', alt: '건물 외벽 3D 광고의 다른 장면' }],
      desc: '대학 캡스톤 광고를 의뢰받아 만들었습니다. 실제 건물 사진 위에 3D 포스터가 펼쳐지는 장면입니다. 사진이랑 따로 놀면 바로 티가 나서 각도와 빛을 맞추는 데 공을 들였습니다. 의뢰하신 분의 이름은 밝히지 않고, 사진 속 글자도 흐리게 가렸습니다.',
      facts: [['맡은 일', '기획부터 완성 컷까지'], ['쓴 도구', 'Blender']]
    },
    aura: {
      title: '제품 사진 없이 만든 유리병 광고',
      tags: ['직접 기획', '3D 제품'],
      media: { src: 'assets/work-aura.jpg', alt: '3D로 만든 유리병 제품 사진' },
      desc: '제품 사진 한 장 없이 3D만으로 만든 광고입니다. 유리에 비치는 빛, 병에 담긴 액체, 라벨까지 전부 3D로 만들고 자막과 소리를 넣었습니다. 의뢰받은 광고가 아니라 제가 직접 기획한 작업입니다.',
      facts: [['맡은 일', '기획부터 소리까지'], ['쓴 도구', 'Blender']]
    },
    money: {
      title: '구독 누수 계산기',
      tags: ['앱인토스 미니앱', '앱'],
      media: { src: 'assets/work-money-check.png', alt: '구독 누수 계산기 화면. 구독을 하나씩 물어보는 카드', portrait: true },
      more: [{ src: 'assets/work-money-check-result.png', alt: '구독 누수 계산기 결과 화면', portrait: true }],
      desc: '안 쓰는 구독에 한 달에 얼마가 나가는지 알려주는 앱입니다. 한꺼번에 물으면 귀찮으니까 한 장에 하나씩만 묻습니다. 로그인도 없고, 적으신 금액은 쓰시는 휴대폰에만 남습니다. 할부와 할인 비교, 시간당 버는 돈 계산도 들어 있습니다.',
      facts: [['걸리는 시간', '30초'], ['로그인', '없음']]
    },
    trust: {
      title: '가입 없이 견적을 맞추는 링크',
      tags: ['웹', '시험판'],
      desc: '파는 분이 링크를 하나 보내면, 사는 분은 가입하지 않고 금액과 조건을 보고 계약까지 갈 수 있게 만든 웹입니다. 말로만 정하면 나중에 서로 기억이 달라지니까 정한 내용이 글로 남게 했습니다. 아직 시험판이고, 실제 계약에 쓸 수 있게 고치고 있습니다.',
      facts: [['순서', '링크, 견적, 조건, 계약'], ['지금 상태', '시험 중']]
    },
    auto: {
      title: '정해진 시간에 알아서 확인하는 프로그램',
      tags: ['업무 자동화'],
      desc: '정해진 시간마다 상태를 확인하고, 이상하면 한 번 더 본 다음 정리해서 알려줍니다. 한 번 실패한 곳은 다음 차례에 이어서 봅니다. 매번 들어가서 들여다보시던 일이 있으면 이런 식으로 줄일 수 있습니다.',
      facts: [['하는 일', '확인, 재확인, 정리'], ['실행', '정해진 시간에']]
    },
    site: {
      title: '지금 보고 계신 이 사이트',
      tags: ['웹', '홈페이지'],
      desc: '남이 만든 부품을 쓰지 않고 만들어서 바깥 서비스가 바뀌어도 깨지지 않습니다. 메일 앱이 없는 분은 문의 내용을 복사해서 보내실 수 있습니다. 서버비는 들지 않습니다.',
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
    var type = pills.length ? pills[0].dataset.type : '3D 광고, 제품 영상';
    var fName = $('#cName'), fContact = $('#cContact'), fMsg = $('#cMsg');
    var err = $('#formErr'), status = $('#formStatus');
    var pvType = $('#pvType'), pvName = $('#pvName'), pvContact = $('#pvContact'), pvMsg = $('#pvMsg');

    function sync() {
      pvType.textContent = type;
      pvName.textContent = fName.value.trim() || '—';
      pvContact.textContent = fContact.value.trim() || '—';
      pvMsg.textContent = fMsg.value.trim() || '필요하신 걸 적으시면 여기에 보입니다.';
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
        '어떤 일: ' + type,
        '이름이나 회사: ' + (fName.value.trim() || '(미기재)'),
        '연락처: ' + fContact.value.trim(),
        '',
        '[필요하신 것]',
        fMsg.value.trim() || '(미기재)'
      ];
      return lines.join('\n');
    }
    function validate() {
      var v = fContact.value.trim();
      var ok = v.length >= 3 && (EMAIL_RE.test(v) || !v.includes('@'));
      fContact.classList.toggle('invalid', !ok);
      err.hidden = ok;
      err.textContent = ok ? '' : (v.includes('@') ? '이메일 주소를 확인해 주세요.' : '이메일이나 카톡 아이디를 적어 주세요.');
      if (!ok) fContact.focus();
      return ok;
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate()) return;
      var subject = '[TREXT 문의] ' + type + ', ' + (fName.value.trim() || '문의');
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
          status.textContent = '보낼 내용을 복사했습니다. 메일이나 메신저에 붙여 넣어 보내 주세요.';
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
