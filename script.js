/* =========================================================
   [1. 메인 비주얼 슬라이더 (Swiper 4.0.7 패럴랙스 효과)]
   - speed: 슬라이드 전환 속도(ms)
   - autoplay.delay: 자동 넘김 간격(ms), 현재 5초(5000)
   - interleaveOffset: 배경 패럴랙스 이동 비율 (0.5 = 절반 속도)
   ========================================================= */
var interleaveOffset = 0.5;
var mainSlider = new Swiper('.main-slider', {
  loop: false,
  speed: 1600,
  autoplay: { delay: 5000 },
  grabCursor: true,
  watchSlidesProgress: true,
  on: {
    // 슬라이드 이동 중 배경 이미지를 시차(Parallax) 이동
    progress: function () {
      var swiper = this;
      for (var i = 0; i < swiper.slides.length; i++) {
        var slideProgress = swiper.slides[i].progress;
        var innerTranslate = slideProgress * swiper.width * interleaveOffset;
        var bg = swiper.slides[i].querySelector('.slide-bgimg');
        if (bg) bg.style.transform = 'translateX(' + innerTranslate + 'px)';
      }
    },
    // 드래그 시작 시 transition 초기화
    touchStart: function () {
      var swiper = this;
      for (var i = 0; i < swiper.slides.length; i++) {
        swiper.slides[i].style.transition = '';
      }
    },
    // 슬라이드 전환 시 배경에도 동일한 transition 속도 적용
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

/* =========================================================
   [2. 우측 원형 썸네일 ↔ 슬라이더 동기화]
   - 썸네일 클릭 시 자동재생을 멈추고 해당 슬라이드로 이동
   ========================================================= */
var thumbButtons = Array.prototype.slice.call(document.querySelectorAll('.cover-thumbs .cover-thumb'));

function setThumbActive(idx) {
  thumbButtons.forEach(function (btn) {
    var bIdx = parseInt(btn.getAttribute('data-slide-index'), 10);
    btn.classList.toggle('is-active', bIdx === idx);
  });
}

thumbButtons.forEach(function (btn) {
  btn.addEventListener('click', function () {
    var idx = parseInt(this.getAttribute('data-slide-index'), 10);
    if (mainSlider.autoplay) mainSlider.autoplay.stop();
    mainSlider.slideTo(idx);
    setThumbActive(idx);
  });
});

mainSlider.on('slideChange', function () {
  setThumbActive(mainSlider.activeIndex || 0);
});

/* =========================================================
   [3. 스크롤 감지: 헤더 배경 전환 & TOP 버튼 노출]
   - 기준 위치: scrollY > 50px
   ========================================================= */
var header = document.getElementById('siteHeader');
var goTopBtn = document.getElementById('goTopBtn');

window.addEventListener('scroll', function () {
  var y = window.scrollY || window.pageYOffset;
  if (y > 50) {
    header.classList.add('scrolled');
    goTopBtn.style.display = 'flex';
  } else {
    header.classList.remove('scrolled');
    goTopBtn.style.display = 'none';
  }
});

/* =========================================================
   [4. 모바일 전체화면 메뉴 오버레이 열기/닫기]
   ========================================================= */
var overlay = document.getElementById('fullMenuOverlay');

document.getElementById('openFullMenu').addEventListener('click', function () {
  overlay.classList.add('active');
});

document.getElementById('closeFullMenu').addEventListener('click', function () {
  overlay.classList.remove('active');
});

// 메뉴 안의 링크를 클릭하면 오버레이를 자동으로 닫음
overlay.querySelectorAll('a').forEach(function (link) {
  link.addEventListener('click', function () {
    overlay.classList.remove('active');
  });
});
