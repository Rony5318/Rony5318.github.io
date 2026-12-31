/* script.js */
/* =========================================================
   [1. 메인 비주얼 슬라이더 (Swiper 4.0.7 패럴랙스 효과)]
   - index.html 에만 .main-slider 가 있으므로 null 가드 처리
   - archive.html 에서는 안전하게 건너뜁니다.
   ========================================================= */
var mainSliderEl = document.querySelector('.main-slider');
var mainSlider = null;

if (mainSliderEl && typeof Swiper !== 'undefined') {
  var interleaveOffset = 0.5;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  mainSlider = new Swiper('.main-slider', {
    loop: true,
    speed: reduceMotion ? 0 : 1600,
    autoplay: reduceMotion ? false : { delay: 5000, disableOnInteraction: false },
    grabCursor: true,
    watchSlidesProgress: true,
    on: {
      progress: function () {
        if (reduceMotion) return;
        var swiper = this;
        for (var i = 0; i < swiper.slides.length; i++) {
          var slideProgress = swiper.slides[i].progress;
          var innerTranslate = slideProgress * swiper.width * interleaveOffset;
          var bg = swiper.slides[i].querySelector('.slide-bgimg');
          if (bg) bg.style.transform = 'translateX(' + innerTranslate + 'px)';
        }
      },
      touchStart: function () {
        var swiper = this;
        for (var i = 0; i < swiper.slides.length; i++) {
          swiper.slides[i].style.transition = '';
        }
      },
      setTransition: function (speed) {
        var swiper = this;
        for (var i = 0; i < swiper.slides.length; i++) {
          swiper.slides[i].style.transition = speed + 'ms';
          var bg = swiper.slides[i].querySelector('.slide-bgimg');
          if (bg) bg.style.transition = speed + 'ms';
        }
      }
    }
  });

  /* [2. 우측 원형 썸네일 & 이전/다음 버튼 ↔ 슬라이더 동기화] */
  var thumbButtons = Array.prototype.slice.call(document.querySelectorAll('.cover-thumbs .cover-thumb'));

  function setThumbActive(idx) {
    thumbButtons.forEach(function (btn) {
      var bIdx = parseInt(btn.getAttribute('data-slide-index'), 10);
      btn.classList.toggle('is-active', bIdx === idx);
      btn.setAttribute('aria-current', bIdx === idx ? 'true' : 'false');
    });
  }

  thumbButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var idx = parseInt(this.getAttribute('data-slide-index'), 10);
      if (mainSlider.autoplay) mainSlider.autoplay.stop();
      mainSlider.slideToLoop(idx);
      setThumbActive(idx);
    });
  });

  var prevBtn = document.querySelector('.slider-prev');
  var nextBtn = document.querySelector('.slider-next');

  if (prevBtn) {
    prevBtn.addEventListener('click', function () {
      if (mainSlider.autoplay) mainSlider.autoplay.stop();
      mainSlider.slidePrev();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', function () {
      if (mainSlider.autoplay) mainSlider.autoplay.stop();
      mainSlider.slideNext();
    });
  }

  mainSlider.on('slideChange', function () {
    setThumbActive(mainSlider.realIndex || 0);
  });
}

/* =========================================================
   [3. 스크롤 감지: 헤더 배경 전환 & TOP 버튼 노출]
   - archive.html 등 .subpage-header 가 있는 페이지는 항상 헤더 배경 유지
   ========================================================= */
var header = document.getElementById('siteHeader');
var goTopBtn = document.getElementById('goTopBtn');

function updateScrollUI() {
  var y = window.scrollY || window.pageYOffset;
  if (header && !header.classList.contains('subpage-header')) {
    if (y > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }
  if (goTopBtn) {
    goTopBtn.style.display = y > 50 ? 'flex' : 'none';
  }
}

window.addEventListener('scroll', updateScrollUI, { passive: true });
updateScrollUI();

/* =========================================================
   [4. 모바일 전체화면 메뉴 오버레이 열기/닫기]
   ========================================================= */
var overlay = document.getElementById('fullMenuOverlay');
var openFullMenuBtn = document.getElementById('openFullMenu');
var closeFullMenuBtn = document.getElementById('closeFullMenu');

function openMenu() {
  if (!overlay) return;
  overlay.classList.add('active');
  overlay.removeAttribute('inert');        /* [C-01] 열림 시 키보드 접근 허용 */
  overlay.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden'; /* [B-1] 메뉴 열림 중 배경 스크롤 잠금 */
  if (openFullMenuBtn) openFullMenuBtn.setAttribute('aria-expanded', 'true');
  if (closeFullMenuBtn) closeFullMenuBtn.focus();
}

function closeMenu(restoreFocus) {
  if (!overlay) return;
  overlay.classList.remove('active');
  overlay.setAttribute('inert', '');       /* [C-01] 닫힘 시 Tab 포커스 차단 */
  overlay.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  if (openFullMenuBtn) {
    openFullMenuBtn.setAttribute('aria-expanded', 'false');
    if (restoreFocus) openFullMenuBtn.focus();
  }
}

if (openFullMenuBtn && overlay) {
  openFullMenuBtn.addEventListener('click', openMenu);
}

if (closeFullMenuBtn && overlay) {
  closeFullMenuBtn.addEventListener('click', function () {
    closeMenu(true);
  });
}

if (overlay) {
  overlay.querySelectorAll('a, .fullmenu-lightbox-btn').forEach(function (el) {
    el.addEventListener('click', function () {
      closeMenu(false);
    });
  });
}

/* =========================================================
   [5. 공용 라이트박스 모달 (index.html & archive.html 공용)]
   - 900px 분기 (<picture>) 이미지 표시
   - ESC 닫기, 배경 클릭 닫기, 닫기 버튼, 포커스 복귀 지원
   ========================================================= */
var lightbox = document.getElementById('portfolioLightbox');
var closeLightboxBtn = document.getElementById('closeLightbox');
var lightboxTitle = document.getElementById('lightboxTitle');
var lightboxCaption = document.getElementById('lightboxCaption');
var lightboxPicture = document.getElementById('lightboxPicture');
var lastFocusedElement = null;

function openLightbox(fileBase, title, altText, triggerEl) {
  if (!lightbox || !lightboxPicture || !fileBase) return;
  lastFocusedElement = triggerEl || document.activeElement;

  var sourceEl = lightboxPicture.querySelector('source');
  var imgEl = lightboxPicture.querySelector('img');

  if (sourceEl) sourceEl.setAttribute('srcset', 'images/mobile/' + fileBase + '.webp');
  if (imgEl) {
    imgEl.setAttribute('src', 'images/pc/' + fileBase + '.webp');
    imgEl.setAttribute('alt', altText || title || '아카이브 이미지');
  }
  if (lightboxTitle) lightboxTitle.textContent = title || '아카이브 이미지';
  if (lightboxCaption) lightboxCaption.textContent = altText || '';

  lightbox.hidden = false;
  document.body.style.overflow = 'hidden';
  if (closeLightboxBtn) closeLightboxBtn.focus();
}

function closeLightbox() {
  if (!lightbox || lightbox.hidden) return;
  lightbox.hidden = true;
  document.body.style.overflow = '';
  if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
    lastFocusedElement.focus();
    lastFocusedElement = null;
  }
}

document.addEventListener('click', function (e) {
  var trigger = e.target.closest('[data-lightbox-file]');
  if (!trigger) return;
  e.preventDefault();
  var fileBase = trigger.getAttribute('data-lightbox-file');
  var title = trigger.getAttribute('data-lightbox-title') || '';
  var altText = trigger.getAttribute('data-lightbox-alt') || title;
  /* [수정 A-5] 모바일 전체메뉴 안에서 연 라이트박스는 닫힐 때 이미 닫힌 메뉴가 아니라 햄버거 버튼으로 포커스 복귀 */
  var focusReturnTarget = trigger.closest('#fullMenuOverlay') ? openFullMenuBtn : trigger;
  openLightbox(fileBase, title, altText, focusReturnTarget);
});

if (closeLightboxBtn) {
  closeLightboxBtn.addEventListener('click', closeLightbox);
}

if (lightbox) {
  lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox) closeLightbox();
  });
}

document.addEventListener('keydown', function (e) {
  if (lightbox && !lightbox.hidden) {
    if (e.key === 'Escape' || e.key === 'Esc') {
      closeLightbox();
      return;
    }
    /* [수정 A-4] 라이트박스 열림 중 Tab 포커스가 모달 밖으로 빠져나가지 않도록 순환 처리 */
    if (e.key === 'Tab') {
      var focusable = lightbox.querySelectorAll('button:not([disabled]), a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
      if (!focusable.length) return;
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  } else if (e.key === 'Escape' || e.key === 'Esc') {
    if (overlay && overlay.classList.contains('active')) {
      closeMenu(true);
    }
  }
  /* [v2 검수 반영] 모바일 전체메뉴 열림 중 Tab 포커스가 메뉴 밖으로 빠져나가지 않도록 순환 처리 */
  if (overlay && overlay.classList.contains('active') && e.key === 'Tab') {
    var menuFocusable = Array.prototype.slice.call(overlay.querySelectorAll('a[href], button:not([disabled])'));
    if (!menuFocusable.length) return;
    var menuFirst = menuFocusable[0];
    var menuLast = menuFocusable[menuFocusable.length - 1];
    if (e.shiftKey && document.activeElement === menuFirst) {
      e.preventDefault();
      menuLast.focus();
    } else if (!e.shiftKey && document.activeElement === menuLast) {
      e.preventDefault();
      menuFirst.focus();
    } else if (!overlay.contains(document.activeElement)) {
      e.preventDefault();
      menuFirst.focus();
    }
  }
});

/* =========================================================
   [6. 푸터 프로젝트 바로가기 select]
   - lightbox:파일명 값은 라이트박스로 열고, 일반 URL은 이동
   ========================================================= */
var footerJump = document.getElementById('footerProjectJump');
if (footerJump) {
  footerJump.addEventListener('change', function () {
    var val = this.value;
    if (!val) return;

    if (val.indexOf('lightbox:') === 0) {
      var fileBase = val.replace('lightbox:', '');
      var selectedOption = this.options[this.selectedIndex];
      var label = selectedOption ? selectedOption.textContent : '아카이브 이미지';
      openLightbox(fileBase, label, label + ' 아카이브 스크린샷', this);
    } else if (val.indexOf('http://') === 0 || val.indexOf('https://') === 0) {
      window.open(val, '_blank', 'noopener');
    } else {
      window.location.href = val;
    }
    this.value = '';
  });
}

/* =========================================================
   [7. 경력 아카이브(archive.html) 탭 UI]
   - role="tablist" / role="tab" / aria-selected / aria-controls
   - 좌/우 화살표 키보드 이동, URL 해시(#infothe, #dmu) 진입 지원
   ========================================================= */
var archiveTabs = Array.prototype.slice.call(document.querySelectorAll('.archive-tab[role="tab"]'));

if (archiveTabs.length > 0) {
  function activateTab(tab, updateHash) {
    archiveTabs.forEach(function (t) {
      var isSelected = t === tab;
      var panelId = t.getAttribute('aria-controls');
      var panel = panelId ? document.getElementById(panelId) : null;

      t.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      t.setAttribute('tabindex', isSelected ? '0' : '-1');
      if (panel) panel.hidden = !isSelected;
    });

    if (updateHash) {
      var hashKey = tab.getAttribute('data-hash');
      if (hashKey && history.replaceState) {
        history.replaceState(null, '', '#' + hashKey);
      }
    }
  }

  archiveTabs.forEach(function (tab, index) {
    tab.addEventListener('click', function () {
      activateTab(tab, true);
    });

    tab.addEventListener('keydown', function (e) {
      var nextIndex = null;
      if (e.key === 'ArrowRight') nextIndex = (index + 1) % archiveTabs.length;
      if (e.key === 'ArrowLeft') nextIndex = (index - 1 + archiveTabs.length) % archiveTabs.length;
      if (e.key === 'Home') nextIndex = 0;
      if (e.key === 'End') nextIndex = archiveTabs.length - 1;

      if (nextIndex !== null) {
        e.preventDefault();
        var nextTab = archiveTabs[nextIndex];
        activateTab(nextTab, true);
        nextTab.focus();
      }
    });
  });

  function syncTabFromHash() {
    var hash = (window.location.hash || '').replace('#', '').toLowerCase();
    var targetTab = archiveTabs.find(function (t) {
      return (t.getAttribute('data-hash') || '').toLowerCase() === hash;
    });
    activateTab(targetTab || archiveTabs[0], false);
  }

  window.addEventListener('hashchange', syncTabFromHash);
  syncTabFromHash();
}

// [아카이브 카테고리 필터] (?cat=... 진입 및 버튼 클릭 연동)
(function initArchiveCategoryFilter() {
  var bar = document.querySelector('.ed-filter-bar');
  if (!bar) return;
  var buttons = Array.prototype.slice.call(bar.querySelectorAll('.ed-filter-btn'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('.ed-card[data-cat]'));
  var countEl = document.querySelector('.ed-filter-count');

  function applyCat(cat) {
    var activeCat = cat || 'all';
    var visible = 0;
    cards.forEach(function (card) {
      var cats = (card.getAttribute('data-cat') || '').split(/\s+/);
      var match = (activeCat === 'all') || cats.indexOf(activeCat) !== -1;
      card.classList.toggle('is-filtered-out', !match);
      if (match) visible += 1;
    });
    buttons.forEach(function (btn) {
      var isAct = btn.getAttribute('data-filter') === activeCat;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-pressed', isAct ? 'true' : 'false');
    });
    if (countEl) {
      countEl.textContent = activeCat === 'all'
        ? countEl.getAttribute('data-all-label')
        : ('선택 분류 ' + visible + '건');
    }
  }

  buttons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var cat = btn.getAttribute('data-filter') || 'all';
      applyCat(cat);
      if (window.history && window.history.replaceState) {
        var url = new URL(window.location.href);
        if (cat === 'all') url.searchParams.delete('cat');
        else url.searchParams.set('cat', cat);
        window.history.replaceState({}, '', url.pathname + url.search + url.hash);
      }
    });
  });

  var params = new URLSearchParams(window.location.search);
  var initial = params.get('cat') || 'all';
  var valid = buttons.some(function (b) { return b.getAttribute('data-filter') === initial; });
  applyCat(valid ? initial : 'all');
})();
