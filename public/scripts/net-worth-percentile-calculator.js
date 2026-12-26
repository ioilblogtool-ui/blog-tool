// 계산은 net-worth-percentile-core.js 가 맡는다. core 를 바꾸면 아래 주소와 페이지의 ?v= 를 함께 올린다.
import { binOf, formatWon, nextStep, percentText, shownPercent, topPercent } from "./net-worth-percentile-core.js?v=20261221";

(() => {
  const root = document.querySelector(".nwp-page");
  const dataEl = document.getElementById("nwp-data");
  if (!root || !dataEl) return;

  const cfg = JSON.parse(dataEl.textContent || "{}");
  const $ = (selector) => root.querySelector(selector);
  const $$ = (selector) => Array.from(root.querySelectorAll(selector));

  const ASSET_KEYS = ["realEstate", "jeonseDeposit", "savings", "domesticStock", "overseasStock", "crypto", "pension"];

  const initialState = {
    realEstate: 500000000,
    jeonseDeposit: 0,
    savings: 30000000,
    domesticStock: 10000000,
    overseasStock: 0,
    crypto: 0,
    pension: 0,
    debt: 300000000,
  };

  let state = { ...initialState };
  let age = "30";
  let activePreset = "capital-owner-30s";

  function num(value, fallback = 0) {
    if (value === null) return fallback; // 주소에 없는 값
    const parsed = Number(String(value ?? "").replace(/[^\d.-]/g, ""));
    return Number.isFinite(parsed) ? parsed : fallback;
  }

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function fmtPercent(value) {
    return `${Math.round(value * 100)}%`;
  }

  function calculate(s) {
    const totalAsset = ASSET_KEYS.reduce((sum, key) => sum + s[key], 0);
    const netWorth = totalAsset - s.debt;
    const debtRatio = totalAsset > 0 ? Math.min(s.debt / totalAsset, 1) : 0;
    const realEstateAmount = s.realEstate + s.jeonseDeposit;
    const financialAmount = s.savings + s.domesticStock + s.overseasStock + s.crypto;
    const otherAmount = s.pension;
    const realEstateRatio = totalAsset > 0 ? realEstateAmount / totalAsset : 0;
    const financialRatio = totalAsset > 0 ? financialAmount / totalAsset : 0;
    const otherRatio = totalAsset > 0 ? otherAmount / totalAsset : 0;

    const top = topPercent(netWorth, cfg.survey);
    const averageMultiple = netWorth / cfg.meanStats.netWorthAverage;

    const top1Krw = cfg.koreaTop1NetWorthKrw;
    let koreaTop1Text;
    if (netWorth > 0) {
      const ratio = top1Krw / netWorth;
      const ratioDisplay = ratio >= 100 ? Math.round(ratio).toLocaleString("ko-KR") : ratio.toFixed(1);
      const inversePercent = (netWorth / top1Krw) * 100;
      const inverseDisplay = inversePercent >= 0.01 ? `약 ${inversePercent.toFixed(2)}%` : "0.01% 미만";
      koreaTop1Text = `한국 부자 TOP10 1위(${cfg.koreaTop1Name} · ${cfg.koreaTop1Display})의 추정 자산은 입력한 순자산의 약 ${ratioDisplay}배입니다. 반대로 말하면 내 순자산은 TOP10 1위 자산의 ${inverseDisplay} 수준입니다.`;
    } else {
      koreaTop1Text = "순자산이 0 이하라 부자 TOP10과의 배율 비교가 어렵습니다.";
    }

    return {
      totalAsset,
      netWorth,
      debtRatio,
      realEstateRatio,
      financialRatio,
      otherRatio,
      top,
      averageMultiple,
      koreaTop1Text,
    };
  }

  function renderRank({ netWorth, top }) {
    const estimated = netWorth > cfg.survey.p90;
    $("#nwpPercentile").textContent = percentText(top);
    $("#nwpLine").textContent = top < 1
      ? "전국 100가구를 순자산 순서로 세우면 맨 앞이에요. (추정)"
      : `전국 100가구를 순자산 순서로 세우면 앞에서 ${shownPercent(top)}번째쯤이에요.${estimated ? " (추정)" : ""}`;
    const mine = binOf(netWorth, cfg.bins);
    $$(".nwp-bar").forEach((bar, i) => {
      bar.classList.toggle("is-mine", i === mine);
      bar.querySelector(".nwp-bar__me").textContent = i === mine ? "우리 집" : "";
    });
    $("#nwpChart").setAttribute("aria-label", `순자산 구간별 가구 비율. 우리 집은 ${cfg.bins[mine].label} 구간이고 전체 가구의 ${cfg.bins[mine].share}%가 여기에 있습니다.`);
  }

  const peersOf = () => cfg.ages.find((item) => item.id === age) ?? cfg.ages[1];

  /** 또래 중앙값·평균과 견준 문장. 공유 글에도 쓴다. */
  function peerLine(netWorth) {
    const { label, median, mean } = peersOf();
    const half = netWorth >= median ? "절반보다 많고" : "절반보다 적고";
    return netWorth > 0 ? `${label} 가구의 ${half}, 또래 평균의 ${(netWorth / mean).toFixed(1)}배예요.` : `${label} 가구의 절반보다 적어요.`;
  }

  function renderPeers({ netWorth }) {
    const { label, median, mean } = peersOf();
    $("#nwpAgeTitle").textContent = `${label} 가구와 비교하면`;
    $("#nwpAgeLine").textContent = peerLine(netWorth);
    const rows = [["우리 집", netWorth], ["또래 중앙값", median], ["또래 평균", mean]];
    const max = Math.max(...rows.map(([, value]) => value));
    $("#nwpPeers").innerHTML = rows.map(([name, value], i) => `<div${i ? "" : ' class="is-mine"'}><span>${name}</span><b>${formatWon(value)}</b><i style="width:${clamp((value / max) * 100, 0, 100)}%"></i></div>`).join("");
    $$("#nwpAgeTable tr[data-age]").forEach((row) => row.classList.toggle("is-mine", row.dataset.age === age));
  }

  function renderKpis(result) {
    $("#nwpNetWorth").textContent = formatWon(result.netWorth);
    $("#nwpAverageMultiple").textContent = result.netWorth > 0 ? `${result.averageMultiple.toFixed(1)}배` : "평균 아래";
    $("#nwpDebtRatio").textContent = fmtPercent(result.debtRatio);
    const next = nextStep(result.netWorth, cfg.survey.points);
    $("#nwpGapAmount").textContent = next ? `+${formatWon(next.need)}` : "상위 10%";
    $("#nwpGapLabel").textContent = next ? `더 모으면 상위 ${next.top}%` : `기준 ${formatWon(cfg.survey.p90)}을 넘었어요`;
  }

  function renderDiagnosis(result) {
    const parts = [];
    if (result.realEstateRatio >= 0.7) {
      parts.push(`총자산의 ${Math.round(result.realEstateRatio * 100)}%가 부동산에 집중되어 있어, 생활비나 투자 기회에 바로 활용할 수 있는 금융자산 비중은 상대적으로 낮습니다.`);
    } else if (result.financialRatio >= 0.5) {
      parts.push(`금융자산 비중이 ${Math.round(result.financialRatio * 100)}%로 높아 유동성이 좋은 자산 구성입니다.`);
    }
    if (result.debtRatio >= 0.5) {
      parts.push(`총자산 대비 부채비율이 ${fmtPercent(result.debtRatio)}로 높은 편이므로 상환 부담을 함께 점검하는 것이 좋습니다.`);
    }
    $("#nwpDiagnosis").textContent = parts.join(" ");
    $("#nwpDiagnosis").hidden = parts.length === 0;
  }

  function renderWaterfall(result) {
    const el = $("#nwpWaterfall");
    if (!el) return;
    const maxValue = Math.max(result.totalAsset, 1);
    const debtWidth = clamp((result.debt ?? 0) / maxValue, 0, 1) * 100;
    const netWidth = clamp(Math.max(result.netWorth, 0) / maxValue, 0, 1) * 100;
    el.innerHTML = `
      <div class="nwp-waterfall-row">
        <span class="nwp-waterfall-label">총자산</span>
        <div class="nwp-waterfall-bar"><span style="width:100%;background:#0f6e56"></span></div>
        <span class="nwp-waterfall-value">${formatWon(result.totalAsset)}</span>
      </div>
      <div class="nwp-waterfall-row">
        <span class="nwp-waterfall-label">부채</span>
        <div class="nwp-waterfall-bar"><span style="width:${debtWidth}%;background:#dc2626"></span></div>
        <span class="nwp-waterfall-value">${formatWon(-state.debt)}</span>
      </div>
      <div class="nwp-waterfall-row">
        <span class="nwp-waterfall-label">순자산</span>
        <div class="nwp-waterfall-bar"><span style="width:${netWidth}%;background:#0f6e56"></span></div>
        <span class="nwp-waterfall-value">${formatWon(result.netWorth)}</span>
      </div>
    `;
  }

  function renderComposition(result) {
    const donut = $("#nwpDonut");
    const legend = $("#nwpCompositionLegend");
    if (!donut || !legend) return;

    const re = result.realEstateRatio * 100;
    const fi = result.financialRatio * 100;
    const ot = result.otherRatio * 100;
    donut.style.background = `conic-gradient(#0f6e56 0% ${re}%, #34d399 ${re}% ${re + fi}%, #d1d5db ${re + fi}% ${re + fi + ot}%, #f3f4f6 ${re + fi + ot}% 100%)`;

    legend.innerHTML = `
      <div><span class="dot" style="background:#0f6e56"></span>부동산 ${Math.round(re)}%</div>
      <div><span class="dot" style="background:#34d399"></span>금융자산 ${Math.round(fi)}%</div>
      <div><span class="dot" style="background:#d1d5db"></span>연금 ${Math.round(ot)}%</div>
    `;
  }

  function renderTop10Card(result) {
    $("#nwpTop10Text").textContent = result.koreaTop1Text;
  }

  function readInputs() {
    ASSET_KEYS.forEach((key) => {
      state[key] = Math.max(num($(`[data-nwp="${key}"]`)?.value, initialState[key]), 0);
    });
    state.debt = Math.max(num($('[data-nwp="debt"]')?.value, initialState.debt), 0);
  }

  function setControl(key, value) {
    const el = $(`[data-nwp="${key}"]`);
    if (!el) return;
    if (el.classList.contains("input-number")) {
      el.value = typeof value === "number" ? value.toLocaleString("ko-KR") : String(value);
    } else {
      el.value = String(value);
    }
  }

  function setAge(id) {
    if (!cfg.ages.some((item) => item.id === id)) return;
    age = id;
    $(`[name="nwpAge"][value="${id}"]`).checked = true;
  }

  function applyState(nextState) {
    Object.entries(nextState).forEach(([key, value]) => setControl(key, value));
  }

  function updateUrl(s) {
    const params = new URLSearchParams({
      re: String(Math.round(s.realEstate)),
      jd: String(Math.round(s.jeonseDeposit)),
      sv: String(Math.round(s.savings)),
      ds: String(Math.round(s.domesticStock)),
      os: String(Math.round(s.overseasStock)),
      cr: String(Math.round(s.crypto)),
      pe: String(Math.round(s.pension)),
      dt: String(Math.round(s.debt)),
      ag: age,
    });
    window.history.replaceState(null, "", `${window.location.pathname}?${params.toString()}`);
  }

  // 공유 주소에 쓰는 이름. 광고·유입 추적 값(utm_source 등)만 붙은 주소는 복원하지 않는다.
  const SHARE_KEYS = ["re", "jd", "sv", "ds", "os", "cr", "pe", "dt", "ag"];

  function restoreFromUrl() {
    const params = new URLSearchParams(window.location.search);
    if (!SHARE_KEYS.some((key) => params.has(key))) return false;
    setAge(params.get("ag"));
    applyState({
      realEstate: num(params.get("re"), initialState.realEstate),
      jeonseDeposit: num(params.get("jd"), initialState.jeonseDeposit),
      savings: num(params.get("sv"), initialState.savings),
      domesticStock: num(params.get("ds"), initialState.domesticStock),
      overseasStock: num(params.get("os"), initialState.overseasStock),
      crypto: num(params.get("cr"), initialState.crypto),
      pension: num(params.get("pe"), initialState.pension),
      debt: num(params.get("dt"), initialState.debt),
    });
    return true;
  }

  function renderPresetState() {
    $$("[data-nwp-preset]").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.nwpPreset === activePreset);
    });
  }

  function applyPreset(id) {
    const preset = cfg.presets.find((item) => item.id === id);
    if (!preset) return;
    activePreset = id;
    applyState({ ...initialState, ...preset.input });
    setAge(preset.age);
    renderPresetState();
    update();
  }

  function update() {
    readInputs();
    const result = calculate(state);
    renderRank(result);
    renderPeers(result);
    renderKpis(result);
    renderDiagnosis(result);
    renderWaterfall({ ...result, debt: state.debt });
    renderComposition(result);
    renderTop10Card(result);
    updateUrl(state);
    $("#nwpShareText").hidden = true;
  }

  /** 공유 글에는 순위만 담는다. 주소창의 주소에는 입력한 금액이 들어 있어 쓰지 않는다. */
  async function share() {
    const { netWorth, top } = calculate(state);
    const url = `${location.origin}${location.pathname}`;
    const text = `우리 집 순자산은 전국 ${percentText(top)}\n${peerLine(netWorth)}`;
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ text, url });
        return;
      } catch (error) {
        if (error.name === "AbortError") return;
      }
    }
    const box = $("#nwpShareText");
    box.value = `${text}\n${url}`;
    let copied = true;
    try {
      await navigator.clipboard.writeText(box.value);
    } catch {
      box.hidden = false;
      box.select();
      copied = document.execCommand("copy");
      box.hidden = copied;
    }
    $("#nwpSaid").textContent = copied ? "결과를 복사했습니다. 붙여넣어 보내 보세요." : "자동 복사가 막혀 있습니다. 아래 글을 직접 복사해 주세요.";
  }

  function bindEvents() {
    $$("[data-nwp]").forEach((el) => {
      el.addEventListener("input", () => {
        activePreset = "";
        renderPresetState();
        update();
      });
      el.addEventListener("change", () => {
        activePreset = "";
        renderPresetState();
        update();
      });
      if (el.classList.contains("input-number")) {
        el.addEventListener("blur", () => {
          const value = num(el.value, 0);
          el.value = value ? value.toLocaleString("ko-KR") : "0";
        });
      }
    });

    $$('[name="nwpAge"]').forEach((radio) => radio.addEventListener("change", () => {
      setAge(radio.value);
      update();
    }));
    $("#nwpShareBtn").addEventListener("click", share);

    $$("[data-nwp-preset]").forEach((button) => {
      button.addEventListener("click", () => applyPreset(button.dataset.nwpPreset));
    });

    document.getElementById("nwpResetBtn")?.addEventListener("click", () => applyPreset("capital-owner-30s"));
    document.getElementById("nwpCopyBtn")?.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(window.location.href);
        const button = document.getElementById("nwpCopyBtn");
        if (button) {
          const original = button.textContent;
          button.textContent = "링크 복사됨";
          setTimeout(() => {
            button.textContent = original;
          }, 1600);
        }
      } catch {
        window.prompt("아래 주소를 복사하세요.", window.location.href);
      }
    });
  }

  const restored = restoreFromUrl();
  if (!restored) applyPreset(activePreset);
  bindEvents();
  renderPresetState();
  update();
})();
