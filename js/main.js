/* ============================================
   지역 홍보 사이트 - 공통 스크립트
   기능: 헤더, 모바일메뉴, 탭, 카운트업,
        히어로 슬라이더, 라이트박스, 카드모달,
        실시간 검색, FAQ 아코디언, 스크롤 리빌,
        날씨 위젯, 상단이동
   ============================================ */

(function () {
  "use strict";

  /* ---------- 1. 헤더 스크롤 효과 ---------- */
  const header = document.querySelector(".header");
  if (header) {
    const onScrollHeader = function () {
      if (window.scrollY > 10) header.classList.add("scrolled");
      else header.classList.remove("scrolled");
    };
    window.addEventListener("scroll", onScrollHeader, { passive: true });
    onScrollHeader();
  }

  /* ---------- 2. 모바일 메뉴 토글 ---------- */
  const navToggle = document.querySelector(".nav__toggle");
  const nav = document.querySelector(".nav");
  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      const isOpen = nav.classList.toggle("open");
      navToggle.classList.toggle("is-active", isOpen);
      navToggle.setAttribute("aria-expanded", isOpen);
    });
    nav.querySelectorAll(".nav__link").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("open");
        navToggle.classList.remove("is-active");
      });
    });
    // 바깥 클릭 시 닫기
    document.addEventListener("click", function (e) {
      if (
        nav.classList.contains("open") &&
        !nav.contains(e.target) &&
        !navToggle.contains(e.target)
      ) {
        nav.classList.remove("open");
        navToggle.classList.remove("is-active");
      }
    });
  }

  /* ---------- 3. 상단 이동 버튼 ---------- */
  const scrollTopBtn = document.querySelector(".scroll-top");
  if (scrollTopBtn) {
    window.addEventListener("scroll", function () {
      scrollTopBtn.classList.toggle("visible", window.scrollY > 400);
    }, { passive: true });
    scrollTopBtn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- 4. 탭 메뉴 ---------- */
  document.querySelectorAll("[data-tabs]").forEach(function (container) {
    const tabs = container.querySelectorAll(".tab");
    const panels = container.querySelectorAll(".tab-panel");
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        const target = tab.getAttribute("data-tab");
        tabs.forEach(function (t) { t.classList.remove("active"); });
        panels.forEach(function (p) {
          p.classList.remove("active");
          p.style.display = "none";
        });
        tab.classList.add("active");
        const panel = container.querySelector("#" + target);
        if (panel) {
          panel.classList.add("active");
          panel.style.display = "block";
        }
      });
    });
  });

  /* ---------- 5. 숫자 카운트업 ---------- */
  const counters = document.querySelectorAll("[data-count]");
  const counterObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.getAttribute("data-count"), 10);
        const suffix = el.getAttribute("data-suffix") || "";
        let current = 0;
        const stepTime = 20;
        const increment = target / (1800 / stepTime);
        const timer = setInterval(function () {
          current += increment;
          if (current >= target) { current = target; clearInterval(timer); }
          el.textContent = Math.floor(current).toLocaleString() + suffix;
        }, stepTime);
        counterObserver.unobserve(el);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(function (c) { counterObserver.observe(c); });

  /* ---------- 6. 현재 연도 ---------- */
  const yearEl = document.querySelector("#current-year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- 7. 스크롤 리빌 애니메이션 ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if (revealEls.length) {
    const revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------- 8. 히어로 슬라이더 ---------- */
  const slider = document.querySelector(".hero-slider");
  if (slider) {
    const slides = slider.querySelectorAll(".hero-slide");
    const dotsWrap = slider.querySelector(".hero-slider__dots");
    const prevBtn = slider.querySelector(".hero-slider__prev");
    const nextBtn = slider.querySelector(".hero-slider__next");
    let current = 0;
    let timer = null;
    const interval = 5500;

    // 도트 생성
    if (dotsWrap) {
      slides.forEach(function (_, i) {
        const dot = document.createElement("button");
        dot.className = "hero-slider__dot";
        dot.setAttribute("aria-label", (i + 1) + "번 슬라이드");
        dot.addEventListener("click", function () { goTo(i); });
        dotsWrap.appendChild(dot);
      });
    }
    const dots = dotsWrap ? dotsWrap.querySelectorAll(".hero-slider__dot") : [];

    function goTo(index) {
      slides[current].classList.remove("active");
      if (dots[current]) dots[current].classList.remove("active");
      current = (index + slides.length) % slides.length;
      slides[current].classList.add("active");
      if (dots[current]) dots[current].classList.add("active");
      resetTimer();
    }
    function next() { goTo(current + 1); }
    function prev() { goTo(current - 1); }
    function resetTimer() {
      if (timer) clearInterval(timer);
      timer = setInterval(next, interval);
    }

    if (prevBtn) prevBtn.addEventListener("click", prev);
    if (nextBtn) nextBtn.addEventListener("click", next);

    // 일시정지 (마우스 오버 시)
    slider.addEventListener("mouseenter", function () { if (timer) clearInterval(timer); });
    slider.addEventListener("mouseleave", resetTimer);

    // 터치 스와이프
    let touchStartX = 0;
    slider.addEventListener("touchstart", function (e) {
      touchStartX = e.touches[0].clientX;
    }, { passive: true });
    slider.addEventListener("touchend", function (e) {
      const diff = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) { diff > 0 ? next() : prev(); }
    }, { passive: true });

    resetTimer();
  }

  /* ---------- 9. 라이트박스 (갤러리) ---------- */
  const galleryItems = document.querySelectorAll(".gallery-item");
  if (galleryItems.length) {
    // 오버레이 생성
    const lightbox = document.createElement("div");
    lightbox.className = "lightbox";
    lightbox.innerHTML =
      '<button class="lightbox__close" aria-label="닫기">&times;</button>' +
      '<button class="lightbox__prev" aria-label="이전">&#8249;</button>' +
      '<button class="lightbox__next" aria-label="다음">&#8250;</button>' +
      '<div class="lightbox__content">' +
        '<div class="lightbox__image"></div>' +
        '<div class="lightbox__caption"></div>' +
      '</div>';
    document.body.appendChild(lightbox);

    const lbImage = lightbox.querySelector(".lightbox__image");
    const lbCaption = lightbox.querySelector(".lightbox__caption");
    const lbClose = lightbox.querySelector(".lightbox__close");
    const lbPrevBtn = lightbox.querySelector(".lightbox__prev");
    const lbNextBtn = lightbox.querySelector(".lightbox__next");

    // 현재 탭 패널 내 이미지 목록
    let currentList = [];
    let currentIndex = 0;

    function getActiveItems() {
      const activePanel = document.querySelector(".tab-panel.active");
      const scope = activePanel || document;
      return Array.prototype.slice.call(scope.querySelectorAll(".gallery-item"));
    }

    function openLightbox(item) {
      currentList = getActiveItems();
      currentIndex = currentList.indexOf(item);
      updateLightbox();
      lightbox.classList.add("open");
      document.body.style.overflow = "hidden";
    }
    function updateLightbox() {
      const item = currentList[currentIndex];
      if (!item) return;
      const bg = item.style.backgroundImage;
      lbImage.style.backgroundImage = bg;
      const cap = item.querySelector(".gallery-item__caption");
      lbCaption.innerHTML = cap ? cap.innerHTML : "";
    }
    function closeLightbox() {
      lightbox.classList.remove("open");
      document.body.style.overflow = "";
    }
    function lbNext() {
      currentIndex = (currentIndex + 1) % currentList.length;
      updateLightbox();
    }
    function lbPrev() {
      currentIndex = (currentIndex - 1 + currentList.length) % currentList.length;
      updateLightbox();
    }

    galleryItems.forEach(function (item) {
      item.setAttribute("tabindex", "0");
      item.setAttribute("role", "button");
      item.addEventListener("click", function () { openLightbox(item); });
      item.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLightbox(item); }
      });
    });

    lbClose.addEventListener("click", closeLightbox);
    lbNextBtn.addEventListener("click", lbNext);
    lbPrevBtn.addEventListener("click", lbPrev);
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", function (e) {
      if (!lightbox.classList.contains("open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowRight") lbNext();
      if (e.key === "ArrowLeft") lbPrev();
    });
  }

  /* ---------- 10. 카드 상세 모달 ---------- */
  const detailCards = document.querySelectorAll("[data-card-id]");
  if (detailCards.length) {
    const modal = document.createElement("div");
    modal.className = "modal-overlay";
    modal.innerHTML =
      '<div class="modal">' +
        '<button class="modal__close" aria-label="닫기">&times;</button>' +
        '<div class="modal__image"></div>' +
        '<div class="modal__body">' +
          '<span class="modal__category"></span>' +
          '<h3 class="modal__title"></h3>' +
          '<div class="modal__meta"></div>' +
          '<p class="modal__text"></p>' +
          '<div class="modal__detail"></div>' +
          '<button class="btn btn--dark modal__cta">문의하기</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(modal);

    const mImage = modal.querySelector(".modal__image");
    const mCat = modal.querySelector(".modal__category");
    const mTitle = modal.querySelector(".modal__title");
    const mMeta = modal.querySelector(".modal__meta");
    const mText = modal.querySelector(".modal__text");
    const mDetail = modal.querySelector(".modal__detail");
    const mCta = modal.querySelector(".modal__cta");
    const mClose = modal.querySelector(".modal__close");

    // 상세 보충 정보 (data-card-id 기반)
    const details = {
      "attr-1": { detail: "운영시간: 연중무휴 / 입장료: 성인 3,000원, 아동 1,500원 / 주차: 무료 200대 가능 / 문의: 055-000-0101", features: ["산림욕장", "캠핑장", "탐방로 3코스"] },
      "attr-2": { detail: "관람시간: 09:00~18:00 / 입장료: 무료 / 해설사 상시 대기 / 문의: 055-000-0102", features: ["국가지정문화재", "해설프로그램"] },
      "attr-3": { detail: "체험시간: 10:00~16:00 / 체험료: 5,000원 / 사전예약 필수 / 문의: 055-000-0103", features: ["물고기관찰", "가족체험", "예약필수"] },
      "attr-4": { detail: "탐방시간: 주간 / 입장료: 무료 / 폭포까지 도보 40분 / 문의: 055-000-0104", features: ["9단폭포", "계곡수영금지", "탐방로"] },
      "attr-5": { detail: "입장: 연중무휴 / 한옥숙박 예약 가능 / 전통체험 프로그램 운영 / 문의: 055-000-0105", features: ["한옥숙박", "전통체험", "한복대여"] },
      "attr-6": { detail: "체험시간: 09:00~15:00 / 체험료: 15,000원(요리포함) / 4~6월 운영 / 문의: 055-000-0106", features: ["산나물채취", "향토요리", "계절한정"] },
      "prod-1": { detail: "중량: 2kg / 보관: 냉장보관 / 배송: 전국택배 / 상품문의: 055-000-0201", features: ["무농약", "산지직송", "냉장배송"] },
      "prod-2": { detail: "용량: 60포 / 섭취: 1일 1포 / 성분: 산삼추출액 / 상품문의: 055-000-0202", features: ["프리미엄", "건강기능", "선물추천"] },
      "prod-3": { detail: "중량: 500g / 성분: 된장+산나물 / 배송: 전국택배 / 상품문의: 055-000-0203", features: ["전통방식", "천연발효"] },
      "prod-4": { detail: "중량: 5kg / 당도: 14~16 Brix / 수확: 10~11월 / 상품문의: 055-000-0204", features: ["고당도", "청정고산지", "선물용"] },
      "prod-5": { detail: "구성: 텀블러+에코백+엽서세트 / 소재: 스테인리스/면 / 상품문의: 055-000-0205", features: ["친환경", "기념품", "실용적"] },
      "prod-6": { detail: "구성: 5종 국 세트 / 조리: 물 500ml + 3분 / 상품문의: 055-000-0206", features: ["간편조리", "건조산나물", "선물세트"] },
      "stay-1": { detail: "객실: 120실 / 체크인 15:00 체크아웃 11:00 / 부대: 온천·수영장·사우나 / 예약: 055-000-0301", features: ["온천", "수영장", "조식포함"] },
      "stay-2": { detail: "객실: 80실 / 체크인 15:00 체크아웃 11:00 / 부대: 레스토랑·피트니스 / 예약: 055-000-0302", features: ["시내인접", "비즈니스", "주차가능"] },
      "stay-3": { detail: "객실: 85실 / 체크인 15:00 체크아웃 11:00 / 부대: 키즈클럽·바비큐 / 예약: 055-000-0303", features: ["가족추천", "키즈클럽", "산전망"] },
      "stay-4": { detail: "객실: 12동 / 체크인 15:00 체크아웃 11:00 / 바비큐장 무료 / 예약: 055-000-0304", features: ["폭포인접", "바비큐", "반려견가능"] },
      "stay-5": { detail: "객실: 8동 / 체크인 15:00 체크아웃 11:00 / 단풍시즌 인기 / 예약: 055-000-0305", features: ["단풍전망", "오션뷰아님", "가족추천"] },
      "stay-6": { detail: "사이트: 50면 / 오토캠핑 25,000원 / 화장실·샤워장 완비 / 예약: 055-000-0306", features: ["오토캠핑", "무료주차", "휴양림내"] },
      "stay-7": { detail: "동: 15동 / 글램핑 130,000원~ / 침구·식기 일체제공 / 예약: 055-000-0307", features: ["글램핑", "풍경좋음", "준비불필요"] },
      "stay-8": { detail: "객실: 6동 / 체크인 15:00 체크아웃 11:00 / 전통체험 포함 / 예약: 055-000-0308", features: ["한옥스테이", "전통체험", "한복대여"] },
      "food-1": { detail: "영업: 11:00~20:00 (월요일 휴무) / 주차: 20대 가능 / 대표메뉴: 산나물정식 12,000원 / 예약: 055-000-0401", features: ["산나물정식", "주차가능", "가족추천"] },
      "food-2": { detail: "영업: 10:30~21:00 / 주차: 15대 가능 / 대표메뉴: 산삼백숙 35,000원 / 예약: 055-000-0402", features: ["보양식", "산삼백숙", "예약권장"] },
      "food-3": { detail: "영업: 11:00~19:30 (화요일 휴무) / 주차: 30대 가능 / 대표메뉴: 손두부비빔밥 10,000원 / 예약: 055-000-0403", features: ["손두부", "산채비빔밥", "현금결제"] },
      "event-1": { detail: "기간: 2026.04.10~04.13 / 장소: 산청읍 일원 / 입장: 무료 / 체험: 산나물채취 5,000원 / 문의: 055-000-0501", features: ["산나물채취", "향토음식시식", "가족체험"] },
      "event-2": { detail: "기간: 2026.07.20~08.10 / 장소: 신등면 야외무대 / 입장: 무료 / 시간: 매주 금토 19:30 / 문의: 055-000-0502", features: ["야외공연", "무료입장", "금토일운영"] },
      "event-3": { detail: "기간: 2026.10.05~11.15 / 장소: 청령산 일원 / 참가비: 10,000원 / 사진콘테스트 병행 / 문의: 055-000-0503", features: ["가이드트레킹", "사진콘테스트", "단풍명소"] },
      "event-4": { detail: "기간: 2026.12.20~12.31 / 장소: 산청읍 한옥마을 / 입장: 무료 / 얼음조각전시, 군고구마 나눔 / 문의: 055-000-0504", features: ["얼음조각", "군고구마나눔", "겨울풍경"] }
    };

    function openModal(card) {
      const id = card.getAttribute("data-card-id");
      const image = card.querySelector(".card__image");
      const cat = card.querySelector(".card__category");
      const title = card.querySelector(".card__title");
      const text = card.querySelector(".card__text");
      const meta = card.querySelector(".card__meta");

      mImage.style.backgroundImage = image ? image.style.backgroundImage : "none";
      mCat.textContent = cat ? cat.textContent : "";
      mCat.style.display = cat ? "inline-block" : "none";
      mTitle.textContent = title ? title.textContent : "";
      mText.textContent = text ? text.textContent : "";
      mMeta.innerHTML = meta ? meta.innerHTML : "";
      mMeta.style.display = meta ? "flex" : "none";

      const d = details[id];
      if (d) {
        let html = '<p class="modal__detail-text">' + d.detail + "</p>";
        if (d.features && d.features.length) {
          html += '<div class="modal__features">';
          d.features.forEach(function (f) {
            html += '<span class="modal__feature">&#10003; ' + f + "</span>";
          });
          html += "</div>";
        }
        mDetail.innerHTML = html;
      } else {
        mDetail.innerHTML = "";
      }

      modal.classList.add("open");
      document.body.style.overflow = "hidden";
    }
    function closeModal() {
      modal.classList.remove("open");
      document.body.style.overflow = "";
    }

    detailCards.forEach(function (card) {
      card.style.cursor = "pointer";
      card.setAttribute("tabindex", "0");
      card.setAttribute("role", "button");
      card.addEventListener("click", function () { openModal(card); });
      card.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openModal(card); }
      });
    });

    mClose.addEventListener("click", closeModal);
    mCta.addEventListener("click", function () {
      closeModal();
      var inSub = window.location.pathname.indexOf("/pages/") > -1;
      window.location.href = inSub ? "contact.html" : "pages/contact.html";
    });
    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeModal();
    });
    document.addEventListener("keydown", function (e) {
      if (modal.classList.contains("open") && e.key === "Escape") closeModal();
    });
  }

  /* ---------- 11. 실시간 검색 필터 ---------- */
  const searchBars = document.querySelectorAll("[data-search]");
  searchBars.forEach(function (searchBar) {
    const scopeSel = searchBar.getAttribute("data-search-scope");
    const scope = scopeSel ? document.querySelector(scopeSel) : document;
    const input = searchBar.querySelector("input[type='text']");
    const select = searchBar.querySelector("select");

    function filter() {
      const query = (input ? input.value : "").toLowerCase().trim();
      const cat = select ? select.value : "";
      const cards = scope.querySelectorAll("[data-card-id]");
      let visibleCount = 0;
      let activeGrid = null;
      cards.forEach(function (card) {
        const title = (card.querySelector(".card__title") || {}).textContent || "";
        const text = (card.querySelector(".card__text") || {}).textContent || "";
        const cardCat = (card.querySelector(".card__category") || {}).textContent || "";
        const matchQuery = !query || title.toLowerCase().indexOf(query) > -1 || text.toLowerCase().indexOf(query) > -1;
        const matchCat = !cat || cat === "전체" || cardCat.indexOf(cat) > -1;
        const panel = card.closest(".tab-panel");
        const panelActive = !panel || panel.classList.contains("active");
        if (matchQuery && matchCat) {
          card.style.display = "";
          if (panelActive) { visibleCount++; activeGrid = card.closest(".card-grid"); }
        } else {
          card.style.display = "none";
        }
      });
      // 결과 없음 메시지 (활성 패널 내)
      const scopeGrids = scope.querySelectorAll(".card-grid");
      scopeGrids.forEach(function (grid) {
        const panel = grid.closest(".tab-panel");
        if (panel && !panel.classList.contains("active")) return;
        let noResult = grid.querySelector(".search-no-result");
        if (visibleCount === 0) {
          if (!noResult) {
            noResult = document.createElement("p");
            noResult.className = "search-no-result";
            noResult.textContent = "검색 결과가 없습니다.";
            grid.appendChild(noResult);
          }
          noResult.style.display = "block";
        } else if (noResult) {
          noResult.style.display = "none";
        }
      });
      // 페이지네이션 리렌더링 트리거
      document.dispatchEvent(new CustomEvent("filter:changed"));
    }

    if (input) input.addEventListener("input", filter);
    if (select) select.addEventListener("change", filter);
  });

  /* ---------- 12. FAQ 아코디언 ---------- */
  const faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach(function (item) {
    const q = item.querySelector(".faq-item__question");
    if (q) {
      q.setAttribute("tabindex", "0");
      q.addEventListener("click", function () {
        const isOpen = item.classList.contains("open");
        faqItems.forEach(function (i) { i.classList.remove("open"); });
        if (!isOpen) item.classList.add("open");
      });
      q.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); q.click(); }
      });
    }
  });

  /* ---------- 13. 날씨 위젯 ---------- */
  const weatherWidget = document.querySelector(".weather-widget");
  if (weatherWidget) {
    // 목업 날씨 데이터
    const data = {
      temp: 18,
      desc: "맑음",
      icon: "\u2600",
      humidity: 42,
      wind: 2.1,
      forecast: [
        { day: "오늘", icon: "\u2600", temp: "18°" },
        { day: "내일", icon: "\u26C5", temp: "21°" },
        { day: "모레", icon: "\u2601", temp: "19°" }
      ]
    };
    let html =
      '<div class="weather-widget__main">' +
        '<span class="weather-widget__icon">' + data.icon + '</span>' +
        '<div><strong class="weather-widget__temp">' + data.temp + '°C</strong>' +
        '<span class="weather-widget__desc">' + data.desc + '</span></div>' +
      '</div>' +
      '<div class="weather-widget__info">' +
        '<span>습도 ' + data.humidity + '%</span>' +
        '<span>바람 ' + data.wind + 'm/s</span>' +
      '</div>' +
      '<div class="weather-widget__forecast">';
    data.forecast.forEach(function (f) {
      html += '<div class="weather-widget__day"><span>' + f.day + '</span><strong>' + f.icon + '</strong><span>' + f.temp + '</span></div>';
    });
    html += '</div>';
    weatherWidget.innerHTML = html;
  }

  /* ---------- 14. 축제 카운트다운 ---------- */
  const cdSection = document.querySelector(".countdown-section");
  if (cdSection) {
    const target = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
    const daysEl = document.getElementById("cd-days");
    const hoursEl = document.getElementById("cd-hours");
    const minsEl = document.getElementById("cd-mins");
    const secsEl = document.getElementById("cd-secs");
    const badgeEl = document.getElementById("cd-badge");
    const dateEl = document.getElementById("cd-date");

    // 타깃 날짜를 텍스트로 표시
    if (dateEl) {
      var d = target;
      var days = ["일", "월", "화", "수", "목", "금", "토"];
      dateEl.textContent = d.getFullYear() + "." +
        String(d.getMonth() + 1).padStart(2, "0") + "." +
        String(d.getDate()).padStart(2, "0") + "(" + days[d.getDay()] + ") 개막 · 청령산 야외무대";
    }

    function pad(n) { return String(n).padStart(2, "0"); }

    function updateCountdown() {
      let diff = target - new Date();
      if (diff < 0) diff = 0;
      var days = Math.floor(diff / 86400000);
      var hours = Math.floor((diff % 86400000) / 3600000);
      var mins = Math.floor((diff % 3600000) / 60000);
      var secs = Math.floor((diff % 60000) / 1000);
      if (daysEl) daysEl.textContent = days;
      if (hoursEl) hoursEl.textContent = pad(hours);
      if (minsEl) minsEl.textContent = pad(mins);
      if (secsEl) secsEl.textContent = pad(secs);
      if (badgeEl) badgeEl.textContent = days <= 0 ? "D-Day" : "D-" + days;
    }

    updateCountdown();
    setInterval(updateCountdown, 1000);
  }

  /* ---------- 15. 접근성 보강 ---------- */
  // 갤러리 아이템에 role=img + aria-label 추가
  document.querySelectorAll(".gallery-item").forEach(function (item) {
    item.setAttribute("role", "img");
    var cap = item.querySelector(".gallery-item__caption h3");
    var capSub = item.querySelector(".gallery-item__caption p");
    var label = (cap ? cap.textContent : "") + (capSub ? " - " + capSub.textContent : "");
    if (label) item.setAttribute("aria-label", label.trim());
  });
  // 카드 이미지는 장식용으로 처리 (스크린리더 건너뜀)
  document.querySelectorAll(".card__image").forEach(function (img) {
    img.setAttribute("aria-hidden", "true");
  });

  /* ---------- 16. 페이지네이션 ---------- */
  document.querySelectorAll(".pagination").forEach(function (pagination) {
    // 연결된 그리드 찾기
    var panel = pagination.closest(".tab-panel");
    var grid = null;
    if (panel) {
      grid = panel.querySelector(".card-grid");
    } else {
      // 패널 밖 페이지네이션(갤러리): 활성 패널의 그리드 탐색
      var tabsC = pagination.closest("[data-tabs]");
      var activePanel = tabsC ? tabsC.querySelector(".tab-panel.active") : null;
      if (activePanel) {
        grid = activePanel.querySelector(".gallery-grid, .card-grid");
      }
      if (!grid) {
        var prev = pagination.previousElementSibling;
        while (prev) {
          if (prev.classList && prev.classList.contains("card-grid")) { grid = prev; break; }
          prev = prev.previousElementSibling;
        }
      }
    }
    if (!grid) return;

    var perPage = parseInt(pagination.getAttribute("data-per-page"), 10) || 3;
    var currentPage = 1;

    function getItems() {
      return Array.prototype.filter.call(grid.children, function (c) {
        return (c.classList.contains("card") || c.classList.contains("gallery-item")) && c.style.display !== "none";
      });
    }

    function render() {
      var items = getItems();
      var totalPages = Math.max(1, Math.ceil(items.length / perPage));
      if (currentPage > totalPages) currentPage = totalPages;
      items.forEach(function (item, i) {
        if (i >= (currentPage - 1) * perPage && i < currentPage * perPage) {
          item.classList.remove("pg-hidden");
        } else {
          item.classList.add("pg-hidden");
        }
      });
      // 페이지네이션 버튼 재생성
      pagination.innerHTML = "";
      var prevA = document.createElement("a");
      prevA.href = "#"; prevA.innerHTML = "&laquo;";
      prevA.setAttribute("aria-label", "이전 페이지");
      if (currentPage === 1) prevA.style.visibility = "hidden";
      prevA.addEventListener("click", function (e) { e.preventDefault(); if (currentPage > 1) { currentPage--; render(); } });
      pagination.appendChild(prevA);

      for (var i = 1; i <= totalPages; i++) {
        (function (pageNum) {
          var a = document.createElement("a");
          a.href = "#"; a.textContent = pageNum;
          if (pageNum === currentPage) a.classList.add("active");
          a.addEventListener("click", function (e) { e.preventDefault(); currentPage = pageNum; render(); });
          pagination.appendChild(a);
        })(i);
      }

      var nextA = document.createElement("a");
      nextA.href = "#"; nextA.innerHTML = "&raquo;";
      nextA.setAttribute("aria-label", "다음 페이지");
      if (currentPage === totalPages) nextA.style.visibility = "hidden";
      nextA.addEventListener("click", function (e) { e.preventDefault(); if (currentPage < totalPages) { currentPage++; render(); } });
      pagination.appendChild(nextA);

      // 페이지가 1개면 페이지네이션 숨김
      pagination.style.display = totalPages > 1 ? "" : "none";
    }

    render();
    // 검색/필터 변경 시 1페이지로 리셋
    document.addEventListener("filter:changed", function () { currentPage = 1; render(); });
    // 탭 전환 시 리렌더
    var tabsContainer = pagination.closest("[data-tabs]");
    if (tabsContainer) {
      tabsContainer.querySelectorAll(".tab").forEach(function (tab) {
        tab.addEventListener("click", function () { currentPage = 1; setTimeout(render, 50); });
      });
    }
  });

  /* ---------- 17. 외부 링크 placeholder 클릭 방지 ---------- */
  document.querySelectorAll('a[href="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
    });
  });
})();
