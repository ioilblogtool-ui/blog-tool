/* ============================================================
 * professor-salary-2026.js
 * 인터랙션: 기준 직급 선택, 대학유형 카드 accordion, 대학 그룹 순위, FAQ
 * ============================================================ */
import { formatManwon, renderGapBar } from "./gap-bar.js";

(function () {
  "use strict";

  // ── 대학 유형 카드 accordion ──────────────────────────────
  let activeTypeId = null;

  function openPanel(card) {
    const panel = card.querySelector(".pf-type-panel");
    const icon  = card.querySelector(".pf-toggle-icon");
    if (!panel) return;
    panel.hidden = false;
    card.classList.add("is-active");
    card.querySelector(".pf-type-card__toggle")?.setAttribute("aria-expanded", "true");
    if (icon) icon.textContent = "▲";
  }

  function closePanel(card) {
    const panel = card.querySelector(".pf-type-panel");
    const icon  = card.querySelector(".pf-toggle-icon");
    if (!panel) return;
    panel.hidden = true;
    card.classList.remove("is-active");
    card.querySelector(".pf-type-card__toggle")?.setAttribute("aria-expanded", "false");
    if (icon) icon.textContent = "▼";
  }

  function initTypeCards() {
    const grid = document.getElementById("pf-type-grid");
    if (!grid) return;

    grid.addEventListener("click", function (e) {
      const card = e.target.closest(".pf-type-card");
      if (!card) return;
      const id = card.dataset.typeId;

      if (activeTypeId === id) {
        closePanel(card);
        activeTypeId = null;
      } else {
        if (activeTypeId) {
          const prev = grid.querySelector(`[data-type-id="${activeTypeId}"]`);
          if (prev) closePanel(prev);
        }
        openPanel(card);
        activeTypeId = id;
        setTimeout(() => card.scrollIntoView({ behavior: "smooth", block: "nearest" }), 60);
      }
    });
  }

  // ── 기준 직급 선택 ───────────────────────────────────────
  function initRankCompare() {
    const wrap = document.getElementById("pf-rank-bars");
    const buttons = document.querySelectorAll("[data-pf-base]");
    if (!wrap || !buttons.length) return;
    const ranks = JSON.parse(wrap.dataset.ranks || "[]");
    const max = Math.max(...ranks.map((r) => r.value));

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const baseIndex = Number(btn.dataset.pfBase);
        const base = ranks[baseIndex];
        // 정교수를 기준으로 고르면 조교수와, 그 밖에는 정교수와 비교한다.
        const other = ranks[baseIndex === ranks.length - 1 ? 0 : ranks.length - 1];
        const diff = other.value - base.value;

        buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        document.getElementById("pf-finding-lead").textContent = `${other.name}는 ${base.name}보다 연봉이`;
        document.getElementById("pf-finding-amount").textContent =
          `${formatManwon(Math.abs(diff))} ${diff > 0 ? "많아요" : "적어요"}`;
        ranks.forEach((r, i) =>
          renderGapBar(document.getElementById(`pf-rank-bar-${i}`), {
            label: `${r.name} 평균 연봉`,
            value: r.value,
            base: base.value,
            max,
            isBase: i === baseIndex,
          }),
        );
      });
    });
  }

  // ── 대학 그룹 순위: 선택한 그룹과의 차이 ─────────────────
  function initUniRank() {
    const items = document.querySelectorAll(".pf-uni-rank__item");
    const summary = document.getElementById("pf-uni-summary");
    items.forEach((item) => {
      item.addEventListener("click", () => {
        const base = Number(item.dataset.uniValue);
        items.forEach((other) => {
          const diff = Number(other.dataset.uniValue) - base;
          other.setAttribute("aria-pressed", String(other === item));
          other.querySelector(".pf-uni-rank__diff").textContent =
            other === item ? "선택" : diff === 0 ? "차이 없음" : `${diff > 0 ? "+" : "−"}${formatManwon(Math.abs(diff))}`;
        });
        if (summary) {
          const name = document.createElement("strong");
          name.textContent = item.dataset.uniName;
          summary.replaceChildren(name, ` 평균 약 ${formatManwon(base)}, ${items.length}개 그룹 중 ${item.dataset.uniRank}위`);
        }
      });
    });
  }

  // ── FAQ accordion ─────────────────────────────────────────
  function initFaq() {
    const items = document.querySelectorAll(".pf-faq-item");
    items.forEach(function (item) {
      const btn = item.querySelector(".pf-faq-q");
      const ans = item.querySelector(".pf-faq-a");
      if (!btn || !ans) return;

      btn.addEventListener("click", function () {
        const open = btn.getAttribute("aria-expanded") === "true";
        btn.setAttribute("aria-expanded", open ? "false" : "true");
        ans.hidden = open;
        item.classList.toggle("is-open", !open);
      });
    });
  }

  // ── 초기화 ───────────────────────────────────────────────
  // type="module"은 문서를 다 읽은 뒤 실행된다.
  initRankCompare();
  initTypeCards();
  initUniRank();
  initFaq();
})();
