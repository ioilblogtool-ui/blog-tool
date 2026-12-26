import { highOilPerPerson } from "./care-support-core.js?v=20261226a";
import { shareFormUrl } from "./form-share-url.js?v=20261226a";

(function () {
  const root = document.querySelector(".hosp-page");
  const dataNode = document.getElementById("hosp-data");
  if (!root || !dataNode) return;

  const { rules = {}, presets = [], targets = [] } = JSON.parse(dataNode.textContent || "{}");
  const field = (name) => root.querySelector(`[data-hosp="${name}"]`);
  const fields = { targetType: field("targetType"), eligiblePeople: field("eligiblePeople"), residenceArea: field("residenceArea") };
  const resetButton = document.getElementById("hospResetBtn");
  const copyButton = document.getElementById("hospCopyBtn");
  const presetButtons = Array.from(root.querySelectorAll("[data-hosp-preset]"));

  const won = (value) => `${Math.round(value).toLocaleString("ko-KR")}원`;
  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };

  function render() {
    const targetType = fields.targetType.value;
    const area = fields.residenceArea.value;
    const people = Math.min(rules.maxPeople || 20, Math.max(1, Math.round(Number(fields.eligiblePeople.value) || 1)));
    const label = targets.find((target) => target.value === targetType)?.label || "대상 확인 필요";
    const perPerson = highOilPerPerson(targetType, area, rules);
    const base = highOilPerPerson(targetType, "capital", rules);
    const total = perPerson * people;

    setText("hosp-total-amount", won(total));
    setText("hosp-per-person-amount", won(perPerson));
    setText("hosp-base-amount", won(base));
    setText("hosp-regional-extra", perPerson > base ? `+${won(perPerson - base)}` : "없음");
    setText("hosp-summary", `${label} ${people}명 · ${won(total)}`);
    setText("hosp-result-interpretation", `${label} ${people}명이 받을 수 있었던 금액은 ${won(total)}입니다. 신청은 2026년 7월 3일, 사용은 8월 31일에 끝나 지금은 새로 신청하거나 쓸 수 없습니다.`);
  }

  function applyPreset(id) {
    const preset = presets.find((item) => item.id === id);
    if (!preset) return;
    fields.targetType.value = preset.targetType;
    fields.eligiblePeople.value = String(preset.eligiblePeople);
    fields.residenceArea.value = preset.residenceArea;
    presetButtons.forEach((button) => button.classList.toggle("is-active", button.dataset.hospPreset === id));
    render();
  }

  Object.values(fields).forEach((el) => {
    el.addEventListener("input", render);
    el.addEventListener("change", render);
  });
  const syncUrl = shareFormUrl(root, "hosp");

  presetButtons.forEach((button) => button.addEventListener("click", () => {
    applyPreset(button.dataset.hospPreset);
    syncUrl();
  }));

  resetButton?.addEventListener("click", () => {
    applyPreset("basic-single");
    syncUrl();
  });

  copyButton?.addEventListener("click", async () => {
    const original = copyButton.textContent;
    try {
      await navigator.clipboard.writeText(pageAddress.href);
      copyButton.textContent = "링크 복사됨";
    } catch {
      copyButton.textContent = "복사 실패";
    }
    setTimeout(() => { copyButton.textContent = original; }, 1500);
  });

  render();
})();
