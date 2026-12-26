import { formatManwon } from "./gap-bar.js";

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

const configNode = document.getElementById("psc-data");

if (!configNode) {
  throw new Error("professor salary calculator config is missing");
}

const { types, ranks, presets, defaultInput } = JSON.parse(configNode.textContent || "{}");
const state = { ...defaultInput };
const numberFormatter = new Intl.NumberFormat("ko-KR");

// 예전 공유 링크의 대학 유형·직급 이름을 지금 구분으로 바꾼다.
const OLD_TYPES = { private_top: "private", private_mid: "private", private_local: "private" };
const OLD_RANKS = { 교수: "정교수" };

// 숫자 입력칸과 상태의 연결. scale은 화면 단위(만 원)를 원으로 바꾸는 배수다.
const FIELDS = [
  { selector: "#pscMySalaryInput", key: "mySalary", param: "my", scale: 10_000, max: 1_000_000, comma: true, blankZero: true },
  { selector: "#pscPerHourInput", key: "perHour", param: "hour", scale: 1, max: 10_000_000, comma: true },
  { selector: "#pscHoursInput", key: "hoursPerWeek", param: "hours", scale: 1, max: 40 },
  { selector: "#pscWeeksInput", key: "weeksPerSemester", param: "weeks", scale: 1, max: 26 },
];

function parseField(field, raw) {
  const parsed = Number(String(raw ?? "").replace(/[^\d.]/g, ""));
  return Number.isFinite(parsed) ? Math.min(parsed, field.max) * field.scale : defaultInput[field.key];
}

function fieldText(field) {
  const value = state[field.key] / field.scale;
  if (field.blankZero && value === 0) return "";
  return field.comma ? numberFormatter.format(value) : String(value);
}

const setText = (selector, value) => {
  const element = $(selector);
  if (element) element.textContent = value;
};

const averageOf = (typeId, rank) => types.find((type) => type.id === typeId).averages[rank];

function diffText(diff) {
  if (diff === 0) return "차이 없음";
  return `${diff > 0 ? "+" : "−"}${formatManwon(Math.abs(diff))}`;
}

function syncInputs() {
  const isFulltime = state.mode === "fulltime";
  $("#pscFulltimeFields")?.classList.toggle("is-hidden", !isFulltime);
  $("#pscAdjunctFields")?.classList.toggle("is-hidden", isFulltime);
  $("#pscMyCard")?.classList.toggle("is-hidden", !isFulltime);
  $("#pscCompareSection")?.classList.toggle("is-hidden", !isFulltime);
  $("#pscResearchSection")?.classList.toggle("is-hidden", !isFulltime);

  const radios = { pscMode: state.mode, pscTypeId: state.typeId, pscRank: state.rank, pscSemesters: String(state.semestersPerYear) };
  Object.entries(radios).forEach(([name, value]) => {
    $$(`input[name="${name}"]`).forEach((radio) => {
      radio.checked = radio.value === value;
    });
  });

  // 입력 중인 칸의 글자는 바꾸지 않는다.
  FIELDS.forEach((field) => {
    const input = $(field.selector);
    if (input && document.activeElement !== input) input.value = fieldText(field);
  });
}

function renderFulltime() {
  const type = types.find((item) => item.id === state.typeId);
  const average = averageOf(state.typeId, state.rank);
  const label = `${type.label.replace(" 평균", "")} ${state.rank}`;

  setText("#pscResultTitle", `${label} 평균 연봉`);
  setText("#pscResultSubtitle", "2021년 교육부 자료 기준, 세전 금액입니다.");
  setText("#pscMainLabel", "평균 연봉");
  setText("#pscMainValue", formatManwon(average));
  setText("#pscMainNote", "2021년 평균");
  setText("#pscMonthlyLabel", "월로 나누면");
  setText("#pscMonthlyValue", formatManwon(average / 12));
  setText("#pscMonthlyNote", "세전, 평균 연봉 ÷ 12");

  if (state.mySalary > 0) {
    const diff = state.mySalary - average;
    setText("#pscMyValue", diff === 0 ? "평균과 같아요" : `${formatManwon(Math.abs(diff))} ${diff > 0 ? "많아요" : "적어요"}`);
    setText("#pscMyNote", `평균의 ${Math.round((state.mySalary / average) * 100)}%`);
  } else {
    setText("#pscMyValue", "-");
    setText("#pscMyNote", "내 연봉을 입력하면 차이가 나옵니다");
  }

  $$("[data-psc-compare-row]").forEach((row) => {
    const isSelected = row.dataset.pscCompareRow === state.typeId;
    const value = averageOf(row.dataset.pscCompareRow, state.rank);
    row.classList.toggle("is-selected", isSelected);
    row.querySelector("[data-psc-average]").textContent = formatManwon(value);
    row.querySelector("[data-psc-diff]").textContent = isSelected ? "선택" : diffText(value - average);
  });
  setText("#pscCompareTitle", `${state.rank} 평균 연봉, 대학 구분별 비교`);
}

function renderAdjunct() {
  const annual = state.perHour * state.hoursPerWeek * state.weeksPerSemester * state.semestersPerYear;
  setText("#pscResultTitle", "시간강사 예상 강의료");
  setText("#pscResultSubtitle", "방학 중 임금, 퇴직금, 주휴수당은 넣지 않은 세전 금액입니다.");
  setText("#pscMainLabel", "예상 연 강의료");
  setText("#pscMainValue", formatManwon(annual));
  setText("#pscMainNote", "추정");
  setText("#pscMonthlyLabel", "12개월로 나누면");
  setText("#pscMonthlyValue", formatManwon(annual / 12));
  setText("#pscMonthlyNote", "추정, 실제로는 학기 중에 받습니다");
}

function updateUrl() {
  const params = new URLSearchParams();
  params.set("mode", state.mode);
  if (state.mode === "fulltime") {
    params.set("type", state.typeId);
    params.set("rank", state.rank);
  } else {
    params.set("sem", String(state.semestersPerYear));
  }
  FIELDS.forEach((field) => {
    const isMine = field.key === "mySalary";
    if (isMine !== (state.mode === "fulltime")) return;
    if (isMine && state.mySalary === 0) return;
    params.set(field.param, String(state[field.key] / field.scale));
  });
  history.replaceState({}, "", `${location.pathname}?${params.toString()}`);
}

function render() {
  syncInputs();
  if (state.mode === "fulltime") renderFulltime();
  else renderAdjunct();
  updateUrl();
}

function restoreFromUrl() {
  const params = new URLSearchParams(location.search);
  const mode = params.get("mode");
  if (mode === "adjunct" || mode === "fulltime") state.mode = mode;
  const typeId = OLD_TYPES[params.get("type")] ?? params.get("type");
  if (types.some((type) => type.id === typeId)) state.typeId = typeId;
  const rank = OLD_RANKS[params.get("rank")] ?? params.get("rank");
  if (ranks.includes(rank)) state.rank = rank;
  const semesters = Number(params.get("sem"));
  if (semesters === 1 || semesters === 2) state.semestersPerYear = semesters;
  FIELDS.forEach((field) => {
    if (params.has(field.param)) state[field.key] = parseField(field, params.get(field.param));
  });
}

function markPreset(id) {
  $$("[data-psc-preset]").forEach((button) => button.classList.toggle("is-active", button.dataset.pscPreset === id));
}

function bindRadios(name, key, convert = (value) => value) {
  $$(`input[name="${name}"]`).forEach((radio) => {
    radio.addEventListener("change", () => {
      if (!radio.checked) return;
      state[key] = convert(radio.value);
      markPreset(null);
      render();
    });
  });
}

function bindEvents() {
  bindRadios("pscMode", "mode");
  bindRadios("pscTypeId", "typeId");
  bindRadios("pscRank", "rank");
  bindRadios("pscSemesters", "semestersPerYear", Number);

  FIELDS.forEach((field) => {
    const input = $(field.selector);
    input?.addEventListener("input", () => {
      state[field.key] = parseField(field, input.value);
      render();
    });
    input?.addEventListener("blur", () => {
      input.value = fieldText(field);
    });
  });

  $$("[data-psc-preset]").forEach((button) => {
    button.addEventListener("click", () => {
      const preset = presets.find((item) => item.id === button.dataset.pscPreset);
      // 입력해 둔 내 연봉은 남기고 비교 대상만 바꾼다.
      Object.assign(state, defaultInput, { mySalary: state.mySalary }, preset.input);
      markPreset(preset.id);
      render();
    });
  });

  $("#pscResetBtn")?.addEventListener("click", () => {
    Object.assign(state, defaultInput);
    markPreset(presets[0].id);
    render();
  });

  $("#pscCopyBtn")?.addEventListener("click", async () => {
    const button = $("#pscCopyBtn");
    try {
      await navigator.clipboard.writeText(location.href);
      button.textContent = "링크 복사 완료";
      setTimeout(() => {
        button.textContent = "링크 복사";
      }, 1600);
    } catch {
      button.textContent = "복사 실패";
    }
  });
}

restoreFromUrl();
if (location.search) markPreset(null);
bindEvents();
render();
