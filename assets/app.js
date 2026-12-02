(() => {
  "use strict";

  const $ = (s) => document.querySelector(s);
  const cards = Array.from(document.querySelectorAll(".card"));
  const empty = $("#empty");
  const q = $("#q");
  const find = $(".find");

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

  function filter(raw) {
    let shown = 0;
    cards.forEach((card) => {
      const ok = matches(card, raw);
      card.hidden = !ok;
      if (ok) shown += 1;
    });
    if (empty) empty.hidden = shown > 0;
  }

  if (q) {
    q.addEventListener("input", (e) => filter(e.target.value));
  }
  const clear = $("#clear");
  if (clear && q) {
    clear.addEventListener("click", () => {
      q.value = "";
      q.focus();
      filter("");
    });
  }

  // #003 처럼 번호 앵커로 들어오면 검색을 펼쳐 그 번호만 보여준다.
  function fromHash() {
    const h = decodeURIComponent(location.hash.replace(/^#/, ""));
    if (!h || !q) return;
    if (find) find.open = true;
    q.value = h;
    filter(h);
  }
  window.addEventListener("hashchange", fromHash);
  fromHash();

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
