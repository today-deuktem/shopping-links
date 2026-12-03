(() => {
  "use strict";

  const $ = (s) => document.querySelector(s);
  const cards = Array.from(document.querySelectorAll(".card"));
  const empty = $("#empty");
  const q = $("#q");
  const find = $(".find");
  const clear = $("#clear");
  const searchForm = $("#searchForm");
  const searchStatus = $("#searchStatus");
  const searchStatusText = $("#searchStatusText");
  const resetSearch = $("#resetSearch");

  const norm = (s) => (s || "").toString().toLowerCase().replace(/[^\w가-힣#]/g, "");

  // 상품 카드는 HTML에 정적으로 들어 있어 JS가 없어도 보인다.
  // 이 스크립트는 '번호로 찾기' 필터만 덧붙인다.
  function matches(card, raw) {
    const v = (raw || "").trim().toLowerCase();
    if (!v) return true;
    const digits = v.replace(/[^\d]/g, "");
    if (digits) {
      const no = card.dataset.no || "";
      if (no === digits || no.padStart(3, "0") === digits) return true;
      if (digits === "0" && no === "0") return true;
    }
    if (v.startsWith("#") && (card.dataset.code || "").slice(1) === v.slice(1)) return true;
    return norm(card.dataset.title).includes(norm(v));
  }

  function syncClear() {
    if (clear && q) clear.hidden = !q.value;
  }

  function syncStatus(shown, raw) {
    const v = (raw || "").trim();
    if (!searchStatus) return;
    searchStatus.hidden = !v;
    if (v && searchStatusText) {
      searchStatusText.textContent = '"' + v + '" 검색 결과 ' + shown + "건";
    }
  }

  function filter(raw) {
    let shown = 0;
    cards.forEach((card) => {
      const ok = matches(card, raw);
      card.hidden = !ok;
      if (ok) shown += 1;
    });
    if (empty) empty.hidden = shown > 0;
    syncClear();
    syncStatus(shown, raw);
    return shown;
  }

  // 결과 영역으로 스크롤: 검색 상태 바 → 없으면 '결과 없음' 안내
  function scrollToResults() {
    const dest = searchStatus && !searchStatus.hidden ? searchStatus : (empty && !empty.hidden ? empty : null);
    if (dest && typeof dest.scrollIntoView === "function") {
      dest.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  if (q) {
    q.addEventListener("input", (e) => filter(e.target.value));
  }

  if (clear && q) {
    clear.addEventListener("click", () => {
      q.value = "";
      q.focus();
      filter("");
    });
  }

  // 찾기 버튼 클릭 또는 엔터 → 결과를 위쪽에 바로 보여준다.
  function submitSearch(e) {
    if (e) e.preventDefault();
    if (!q) return;
    filter(q.value);
    scrollToResults();
  }
  if (searchForm) searchForm.addEventListener("submit", submitSearch);

  if (resetSearch) {
    resetSearch.addEventListener("click", () => {
      if (q) q.value = "";
      filter("");
      if (q) q.focus();
    });
  }

  // #003 처럼 번호 앵커로 들어오면 검색을 펼쳐 그 번호만 보여준다.
  function fromHash() {
    const h = decodeURIComponent(location.hash.replace(/^#/, ""));
    if (!h || !q) return;
    // 페이지 안 앵커(#list 등)는 검색어가 아니다.
    if (document.getElementById(h)) return;
    if (find) find.open = true;
    q.value = h;
    filter(h);
  }
  window.addEventListener("hashchange", fromHash);
  fromHash();
  syncClear();

  // 고지·업데이트 시각은 products.json이 있으면 그 값으로 맞춘다(없으면 HTML 값 유지).
  fetch("./products.json", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : null))
    .then((doc) => {
      if (!doc) return;
      const d = $("#disclosure");
      if (d && doc.disclosure) d.textContent = doc.disclosure;
      const u = $("#updated");
      if (u && doc.updated_at) {
        u.textContent = String(doc.updated_at).slice(0, 10).replace(/-/g, ".") + " 업데이트";
      }
    })
    .catch(() => {});
})();
