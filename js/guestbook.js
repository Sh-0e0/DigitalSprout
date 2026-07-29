/* ============================================
   방명록 스크립트 (Supabase 연동)
   기능: 방명록 조회, 작성, 삭제 (비밀번호 검증)
   ============================================ */

import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

/* ---------- Supabase 설정 ---------- */
const SUPABASE_URL = "https://okrjihfovvsfqtezxoip.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9rcmppaGZvdnZzZnF0ZXp4b2lwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODUxOTYyOTksImV4cCI6MjEwMDc3MjI5OX0.I-fI7rbgwEeF-ewadSiZIdRahtEBxbJ8vg_LycrHTAo";

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

/* ---------- 폭죽 애니메이션 (canvas-confetti) ---------- */
const CONFETTI_COLORS = ["#1a7a4c", "#0f5232", "#f4a623", "#e8741c", "#ffffff"];

function fireConfetti() {
  if (typeof window.confetti !== "function") return;

  var defaults = {
    spread: 360,
    ticks: 80,
    gravity: 0.8,
    decay: 0.94,
    startVelocity: 32,
    colors: CONFETTI_COLORS,
    shapes: ["star", "circle"],
    scalar: 1.1
  };

  function shoot(opts) {
    window.confetti(
      Object.assign({}, defaults, opts)
    );
  }

  // 중앙 폭발
  setTimeout(function () {
    shoot({ particleCount: 60, origin: { x: 0.5, y: 0.7 } });
  }, 0);

  // 좌측 폭발
  setTimeout(function () {
    shoot({ particleCount: 40, origin: { x: 0.2, y: 0.8 }, angle: 60, spread: 70 });
  }, 150);

  // 우측 폭발
  setTimeout(function () {
    shoot({ particleCount: 40, origin: { x: 0.8, y: 0.8 }, angle: 120, spread: 70 });
  }, 300);

  // 추가 살수
  setTimeout(function () {
    shoot({ particleCount: 30, origin: { x: 0.5, y: 0.5 }, startVelocity: 45 });
  }, 500);
}

/* ---------- 상태 ---------- */
const PER_PAGE = 5;
let currentPage = 1;
let totalCount = 0;

/* ---------- DOM 요소 ---------- */
const form = document.getElementById("guestbook-form");
const nameInput = document.getElementById("gb-name");
const passwordInput = document.getElementById("gb-password");
const messageInput = document.getElementById("gb-message");
const charCount = document.getElementById("gb-char-count");
const submitBtn = document.getElementById("gb-submit");
const listEl = document.getElementById("guestbook-list");
const paginationEl = document.getElementById("guestbook-pagination");
const countTextEl = document.getElementById("gb-count-text");

/* ---------- 유틸: HTML 이스케이프 (XSS 방지) ---------- */
function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

/* ---------- 유틸: 상대 시간 표시 ---------- */
function formatRelativeTime(dateStr) {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now - date;
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (mins < 1) return "방금 전";
  if (mins < 60) return mins + "분 전";
  if (hours < 24) return hours + "시간 전";
  if (days < 7) return days + "일 전";

  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  return y + "." + m + "." + d + " " + hh + ":" + mm;
}

/* ---------- 유틸: 토스트 메시지 ---------- */
function showToast(message, type) {
  const existing = document.querySelector(".gb-toast");
  if (existing) existing.remove();

  const toast = document.createElement("div");
  toast.className = "gb-toast" + (type === "error" ? " gb-toast--error" : "");
  toast.textContent = message;
  document.body.appendChild(toast);

  requestAnimationFrame(function () {
    toast.classList.add("gb-toast--show");
  });

  setTimeout(function () {
    toast.classList.remove("gb-toast--show");
    setTimeout(function () { toast.remove(); }, 300);
  }, 2800);
}

/* ---------- 방명록 목록 조회 ---------- */
async function loadGuestbook() {
  showLoading();

  try {
    const from = (currentPage - 1) * PER_PAGE;
    const to = from + PER_PAGE - 1;

    const { data, error, count } = await supabase
      .from("guestbook")
      .select("id,name,message,created_at", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(from, to);

    if (error) throw error;

    totalCount = count || 0;
    renderList(data || []);
    renderPagination();
    updateCountText();
  } catch (err) {
    listEl.innerHTML =
      '<div class="guestbook-empty">' +
        '<div class="guestbook-empty__icon">&#9888;</div>' +
        "<p>방명록을 불러오는 중 오류가 발생했습니다.</p>" +
        '<button class="btn btn--dark" onclick="location.reload()">다시 시도</button>' +
      "</div>";
  }
}

/* ---------- 로딩 상태 ---------- */
function showLoading() {
  let html = "";
  for (var i = 0; i < 3; i++) {
    html +=
      '<div class="guestbook-entry guestbook-entry--skeleton">' +
        '<div class="guestbook-entry__avatar"></div>' +
        '<div class="guestbook-entry__content">' +
          '<div class="guestbook-skeleton-line" style="width: 120px;"></div>' +
          '<div class="guestbook-skeleton-line" style="width: 80%; margin-top: 10px;"></div>' +
          '<div class="guestbook-skeleton-line" style="width: 60%; margin-top: 6px;"></div>' +
        "</div>" +
      "</div>";
  }
  listEl.innerHTML = html;
}

/* ---------- 유틸: 아바타 색상 (이름 해시) ---------- */
function getAvatarColor(name) {
  var hash = 0;
  for (var i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash) % 6;
}

/* ---------- 목록 렌더링 ---------- */
function renderList(entries) {
  if (!entries.length) {
    listEl.innerHTML =
      '<div class="guestbook-empty">' +
        '<div class="guestbook-empty__icon">&#9993;</div>' +
        "<p>아직 작성된 방명록이 없습니다.</p>" +
        "<span>첫 번째 방명록을 남겨보세요!</span>" +
      "</div>";
    return;
  }

  listEl.innerHTML = entries.map(function (entry) {
    var initial = (entry.name || "?").charAt(0).toUpperCase();
    var colorClass = "gb-avatar--" + getAvatarColor(entry.name || "");
    return (
      '<article class="guestbook-entry" data-id="' + entry.id + '">' +
        '<div class="guestbook-entry__avatar ' + colorClass + '">' + escapeHtml(initial) + "</div>" +
        '<div class="guestbook-entry__content">' +
          '<div class="guestbook-entry__header">' +
            '<span class="guestbook-entry__name">' + escapeHtml(entry.name) + "</span>" +
            '<span class="guestbook-entry__date">' + formatRelativeTime(entry.created_at) + "</span>" +
          "</div>" +
          '<p class="guestbook-entry__message">' + escapeHtml(entry.message).replace(/\n/g, "<br>") + "</p>" +
        "</div>" +
        '<button class="guestbook-entry__delete" data-id="' + entry.id + '" aria-label="삭제">&#128465;</button>' +
      "</article>"
    );
  }).join("");

  listEl.querySelectorAll(".guestbook-entry__delete").forEach(function (btn) {
    btn.addEventListener("click", function () {
      openDeleteModal(btn.getAttribute("data-id"));
    });
  });
}

/* ---------- 페이지네이션 ---------- */
function renderPagination() {
  var totalPages = Math.ceil(totalCount / PER_PAGE);
  paginationEl.innerHTML = "";

  if (totalPages <= 1) {
    paginationEl.style.display = "none";
    return;
  }
  paginationEl.style.display = "flex";

  var prev = document.createElement("a");
  prev.href = "#";
  prev.innerHTML = "&laquo;";
  prev.setAttribute("aria-label", "이전 페이지");
  if (currentPage === 1) prev.style.visibility = "hidden";
  prev.addEventListener("click", function (e) {
    e.preventDefault();
    if (currentPage > 1) { currentPage--; loadGuestbook(); scrollToList(); }
  });
  paginationEl.appendChild(prev);

  for (var i = 1; i <= totalPages; i++) {
    (function (pageNum) {
      var a = document.createElement("a");
      a.href = "#";
      a.textContent = pageNum;
      if (pageNum === currentPage) a.classList.add("active");
      a.addEventListener("click", function (e) {
        e.preventDefault();
        currentPage = pageNum;
        loadGuestbook();
        scrollToList();
      });
      paginationEl.appendChild(a);
    })(i);
  }

  var next = document.createElement("a");
  next.href = "#";
  next.innerHTML = "&raquo;";
  next.setAttribute("aria-label", "다음 페이지");
  if (currentPage === totalPages) next.style.visibility = "hidden";
  next.addEventListener("click", function (e) {
    e.preventDefault();
    if (currentPage < totalPages) { currentPage++; loadGuestbook(); scrollToList(); }
  });
  paginationEl.appendChild(next);
}

function scrollToList() {
  var top = listEl.getBoundingClientRect().top + window.scrollY - 120;
  window.scrollTo({ top: top, behavior: "smooth" });
}

/* ---------- 총 개수 텍스트 ---------- */
function updateCountText() {
  if (countTextEl) {
    countTextEl.textContent = "총 " + totalCount.toLocaleString() + "개의 방명록";
  }
}

/* ---------- 방명록 작성 ---------- */
form.addEventListener("submit", async function (e) {
  e.preventDefault();

  var name = nameInput.value.trim();
  var message = messageInput.value.trim();
  var password = passwordInput.value;

  if (!name || !message || !password) return;
  if (password.length < 4 || password.length > 20) {
    showToast("비밀번호는 4~20자 이내여야 합니다.", "error");
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "작성 중...";

  try {
    var { data, error } = await supabase.rpc("insert_guestbook_entry", {
      p_name: name,
      p_message: message,
      p_password: password
    });

    if (error) throw error;

    form.reset();
    charCount.textContent = "0";
    currentPage = 1;
    await loadGuestbook();
    fireConfetti();
    showToast("방명록이 등록되었습니다.");

    setTimeout(function () {
      var top = listEl.getBoundingClientRect().top + window.scrollY - 120;
      window.scrollTo({ top: top, behavior: "smooth" });
    }, 200);
  } catch (err) {
    showToast("등록 중 오류가 발생했습니다. 다시 시도해주세요.", "error");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "방명록 남기기";
  }
});

/* ---------- 글자 수 카운트 ---------- */
messageInput.addEventListener("input", function () {
  charCount.textContent = String(messageInput.value.length);
});

/* ---------- 삭제 모달 ---------- */
let deleteModalEl = null;
let deleteTargetId = null;

function openDeleteModal(id) {
  deleteTargetId = id;

  if (!deleteModalEl) {
    deleteModalEl = document.createElement("div");
    deleteModalEl.className = "modal-overlay";
    deleteModalEl.innerHTML =
      '<div class="modal" style="max-width: 400px;">' +
        '<button class="modal__close" aria-label="닫기">&times;</button>' +
        '<div class="modal__body" style="padding: 32px 28px;">' +
          '<h3 class="modal__title" style="text-align: center; margin-bottom: 8px;">방명록 삭제</h3>' +
          '<p style="text-align: center; color: var(--text-light); margin-bottom: 20px;">작성 시 입력한 비밀번호를 입력해주세요.</p>' +
          '<div class="form-group">' +
            '<input type="password" id="gb-delete-password" placeholder="비밀번호" maxlength="20" style="text-align: center;">' +
          "</div>" +
          '<p id="gb-delete-error" style="color: #e74c3c; font-size: 0.88rem; text-align: center; margin-bottom: 16px; display: none;">비밀번호가 일치하지 않습니다.</p>' +
          '<div style="display: flex; gap: 10px;">' +
            '<button class="btn btn--dark" id="gb-delete-cancel" style="flex: 1; background-color: var(--bg-gray); color: var(--text-color);">취소</button>' +
            '<button class="btn btn--primary" id="gb-delete-confirm" style="flex: 1;">삭제</button>' +
          "</div>" +
        "</div>" +
      "</div>";
    document.body.appendChild(deleteModalEl);

    var closeBtn = deleteModalEl.querySelector(".modal__close");
    var cancelBtn = deleteModalEl.querySelector("#gb-delete-cancel");
    var confirmBtn = deleteModalEl.querySelector("#gb-delete-confirm");
    var errorP = deleteModalEl.querySelector("#gb-delete-error");
    var pwInput = deleteModalEl.querySelector("#gb-delete-password");

    function closeDeleteModal() {
      deleteModalEl.classList.remove("open");
      document.body.style.overflow = "";
      pwInput.value = "";
      errorP.style.display = "none";
    }

    closeBtn.addEventListener("click", closeDeleteModal);
    cancelBtn.addEventListener("click", closeDeleteModal);
    deleteModalEl.addEventListener("click", function (e) {
      if (e.target === deleteModalEl) closeDeleteModal();
    });

    confirmBtn.addEventListener("click", async function () {
      var pw = pwInput.value;
      if (!pw) return;

      confirmBtn.disabled = true;
      confirmBtn.textContent = "삭제 중...";

      try {
        var { data, error } = await supabase.rpc("delete_guestbook_entry", {
          p_id: deleteTargetId,
          p_password: pw
        });

        if (error) throw error;

        if (data === true) {
          closeDeleteModal();
          showToast("방명록이 삭제되었습니다.");
          await loadGuestbook();
        } else {
          errorP.style.display = "block";
          pwInput.value = "";
          pwInput.focus();
        }
      } catch (err) {
        showToast("삭제 중 오류가 발생했습니다.", "error");
      } finally {
        confirmBtn.disabled = false;
        confirmBtn.textContent = "삭제";
      }
    });

    pwInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") confirmBtn.click();
    });
    document.addEventListener("keydown", function (e) {
      if (deleteModalEl.classList.contains("open") && e.key === "Escape") closeDeleteModal();
    });
  }

  deleteModalEl.classList.add("open");
  document.body.style.overflow = "hidden";
  setTimeout(function () {
    var pwInput = deleteModalEl.querySelector("#gb-delete-password");
    if (pwInput) pwInput.focus();
  }, 100);
}

/* ---------- 초기 로드 ---------- */
loadGuestbook();
