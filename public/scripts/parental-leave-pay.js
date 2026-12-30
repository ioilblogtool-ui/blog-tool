import { shareInputs } from "./form-share-url.js";
import { LEAVE_PAY_PHASES, allowedLeaveMonths, estimateLeavePay, householdFlow, leavePayForMonth, shortLeaveMonth } from "./parental-leave-pay-core.js";
import { calcSixPlusSix } from "./six-plus-six-core.js";

const $ = (id) => document.getElementById(id);
const num = (id) => Math.max(0, Number($(id).value) || 0);
const setText = (id, text) => { $(id).textContent = text; };
const comma = (value) => new Intl.NumberFormat("ko-KR").format(value);

function formatWon(value) {
  return `${comma(Math.round(value))}원`;
}

function formatKoreanAmount(value) {
  const man = Math.round(value / 10000);
  const eok = Math.floor(man / 10000);
  const rest = man % 10000;
  if (eok > 0) return rest > 0 ? `${eok}억 ${comma(rest)}만원` : `${eok}억원`;
  return `${comma(man)}만원`;
}

function formatChange(value) {
  const man = Math.round(value / 10000);
  if (man === 0) return "차이 없음";
  return `${man > 0 ? "+" : "−"}${formatKoreanAmount(Math.abs(value))}`;
}

const range = (from, to) => (from === to ? `${from}` : `${from}~${to}`);

// ── 월별 막대: 초록은 받는 급여, 점선은 평소 월급보다 줄어든 만큼 ─────────────
function renderMonths(wage, rows) {
  const max = Math.max(1, wage, ...rows.map((r) => r.pay));
  $("leavePayMonthsChart").innerHTML = rows
    .map((r) => {
      const loss = Math.max(0, wage - r.pay);
      return `<li>
        <span class="plp-months__col" aria-hidden="true">${loss > 0 ? `<i class="plp-months__loss" style="height:${(loss / max) * 100}%"></i>` : ""}<i class="plp-months__pay" style="height:${(r.pay / max) * 100}%"></i></span>
        <span aria-hidden="true">${r.month}</span><span class="sr-only">${r.month}개월차 ${formatKoreanAmount(r.pay)}</span>
      </li>`;
    })
    .join("");

  // 12개월을 넘으면 좁은 화면에서 옆으로 넘겨 본다.
  const scroll = $("leavePayMonthsScroll");
  scroll.classList.toggle("is-long", rows.length > 12);
  if (rows.length > 12) scroll.tabIndex = 0;
  else scroll.removeAttribute("tabindex");
  $("leavePayLossLegend").hidden = !rows.some((r) => r.pay < wage);
}

// ── 구간별 급여: 같은 금액이 이어지는 기간을 한 줄로 묶는다 ───────────────────
function renderPhases(wage, months, singleParent) {
  let from = 1;
  $("leavePayPhases").innerHTML = LEAVE_PAY_PHASES.map((phase) => {
    const start = from;
    const end = Math.min(phase.untilMonth, months);
    from = phase.untilMonth + 1;
    if (start > months) return "";
    const r = leavePayForMonth(wage, start, singleParent);
    const status =
      r.status === "cap" ? `상한 적용, 월급 ${formatKoreanAmount(wage)}` : r.status === "min" ? "하한 70만원 적용" : "상한 미적용";
    return `<tr>
        <th scope="row">${range(start, end)}개월<span>통상임금 ${r.ratio}, 상한 ${r.cap / 10000}만원</span></th>
        <td><strong>${formatKoreanAmount(r.pay)}</strong><span>${status}</span></td>
      </tr>`;
  }).join("");
}

const STATUS_LABEL = { cap: "상한 적용", min: "하한 적용", none: "미적용" };

function renderLeave({ wage, requested, months, singleParent, extension }) {
  const result = estimateLeavePay(wage, months, singleParent);
  setText("leavePayMonthlyWageHint", formatKoreanAmount(wage));
  setText("leavePayTotalSummary", formatKoreanAmount(result.total));
  setText("leavePayAverageSummary", formatKoreanAmount(result.average));
  setText("leavePayReplacementSummary", `${(result.replacementRate * 100).toFixed(1)}%`);
  setText("leavePayAllowanceSummary", `${allowedLeaveMonths(extension)}개월`);
  setText("leavePayTotalLabel", `${months}개월 동안 받는 돈`);
  const notes = [`상한 적용 ${result.cappedCount}개월`];
  if (result.minCount > 0) notes.push(`하한 적용 ${result.minCount}개월`);
  if (requested > months) notes.unshift(`이 조건은 최대 ${months}개월이라 ${months}개월로 계산`);
  setText("leavePaySummaryNote", notes.join(", "));
  renderMonths(wage, result.rows);
  renderPhases(wage, months, singleParent);

  $("leavePayTable").innerHTML = result.rows
    .map((row) => `
      <tr>
        <td>${row.month}개월차</td>
        <td>${row.ratio}</td>
        <td>${formatWon(row.cap)}</td>
        <td>${formatWon(row.pay)}</td>
        <td>${STATUS_LABEL[row.status]}</td>
      </tr>
    `)
    .join("");
}

// ── 6+6 부모육아휴직제 ───────────────────────────────────────────────────────
function renderSix() {
  const childAge = $("sixChildAgeMonths").value === "" ? 0 : num("sixChildAgeMonths");
  const r = calcSixPlusSix({
    motherWage: num("sixMotherWage"),
    fatherWage: num("sixFatherWage"),
    motherMonths: num("sixMotherMonths"),
    fatherMonths: num("sixFatherMonths"),
    childAgeMonths: childAge,
  });
  const total = r.motherSpecial.total + r.fatherSpecial.total;
  const gain = total - r.motherNormal.total - r.fatherNormal.total;
  setText("sixHouseholdTotalValue", formatKoreanAmount(total));
  setText("sixDifferenceValue", formatChange(gain));
  setText("sixMotherTotalValue", formatKoreanAmount(r.motherSpecial.total));
  setText("sixFatherTotalValue", formatKoreanAmount(r.fatherSpecial.total));
  const months = Math.max(r.motherSpecial.effectiveMonths, r.fatherSpecial.effectiveMonths);
  const limited = Math.max(num("sixMotherMonths"), num("sixFatherMonths")) > r.extensionMonths;
  setText("sixDecisionCopy", [
    r.specialEligible
      ? `두 사람이 함께 채운 첫 ${r.specialUntil}개월에 6+6 상한을 적용했습니다.`
      : "아이가 생후 18개월이 되기 전에 부모가 모두 휴직해야 해서 일반 급여로 계산했습니다.",
    limited ? "한 사람이라도 3개월보다 짧게 쓰면 한 사람당 12개월까지만 계산합니다." : "",
  ].join(" ").trim());

  const cell = (leave, i) => (i < leave.effectiveMonths ? formatKoreanAmount(leave.monthly[i]) : "-");
  $("sixComparisonTable").innerHTML = Array.from({ length: months }, (_, i) => {
    const more = (r.motherSpecial.monthly[i] ?? 0) + (r.fatherSpecial.monthly[i] ?? 0) - (r.motherNormal.monthly[i] ?? 0) - (r.fatherNormal.monthly[i] ?? 0);
    return `<tr><td>${i + 1}개월차</td><td>${cell(r.motherSpecial, i)}</td><td>${cell(r.fatherSpecial, i)}</td><td>${formatChange(more)}</td></tr>`;
  }).join("");
}

// ── 1~2주 단기 육아휴직 ──────────────────────────────────────────────────────
function renderShort({ wage, singleParent }) {
  const used = Number($("shortUsedMonths").value);
  $("shortLeaveTable").innerHTML = [["1주(7일)", 7], ["2주(14일)", 14]]
    .map(([label, days]) => {
      const r = shortLeaveMonth(wage, days, used, singleParent);
      return `<tr>
        <th scope="row">${label}</th>
        <td>${formatKoreanAmount(r.leavePay)}</td>
        <td>${formatKoreanAmount(r.companyPay)}</td>
        <td><strong>${formatKoreanAmount(r.total)}</strong><span>${formatChange(r.change)}</span></td>
      </tr>`;
    })
    .join("");
  setText("shortLeaveWage", formatKoreanAmount(wage));
}

// ── 휴직 중 가구 소득 ────────────────────────────────────────────────────────
function renderHousehold({ wage, months, singleParent }) {
  const includeSupport = $("homeBirth").value === "UNTIL_2026";
  const savings = num("homeSavings");
  const flow = householdFlow({
    wage,
    takerNet: num("homeTakerNet"),
    spouseNet: num("homeSpouseNet"),
    leaveMonths: months,
    singleParent,
    childAge: Number($("leavePayStartMonth").value),
    includeSupport,
    savings,
  });
  setText("homeShortfall", flow.shortfall > 0 ? formatKoreanAmount(flow.shortfall) : "부족분 없음");
  setText("homeAverage", formatKoreanAmount(flow.total / flow.rows.length));
  setText("homeTotal", formatKoreanAmount(flow.total));
  setText("homeSavingsMonths", flow.savingsMonths >= months ? "휴직 끝까지 가능" : flow.savingsMonths > 0 ? `휴직 ${flow.savingsMonths}개월차까지` : "첫 달부터 부족");
  $("homeBirthNote").hidden = includeSupport;

  // 같은 금액이 이어지는 달을 한 줄로 묶는다
  const groups = [];
  flow.rows.forEach((row) => {
    const last = groups.at(-1);
    if (last && last.onLeave === row.onLeave && last.own === row.own && last.support === row.support) last.to = row.month;
    else groups.push({ ...row, from: row.month, to: row.month });
  });
  $("homeTable").innerHTML = groups
    .map((g) => `<tr>
        <th scope="row">${range(g.from, g.to)}개월차<span>${g.onLeave ? "휴직" : "복직"}</span></th>
        <td>${formatKoreanAmount(g.own)}</td>
        <td>${formatKoreanAmount(g.support)}</td>
        <td><strong>${formatKoreanAmount(g.total)}</strong><span>${formatChange(g.change)}</span></td>
      </tr>`)
    .join("");
}

function render() {
  const extension = $("leavePayExtensionType").value;
  const requested = Number($("leavePayMonths").value);
  const state = {
    wage: num("leavePayMonthlyWage"),
    requested,
    extension,
    months: Math.min(requested, allowedLeaveMonths(extension)),
    singleParent: extension === "SINGLE_PARENT",
  };
  renderLeave(state);
  renderSix();
  renderShort(state);
  renderHousehold(state);
}

function flashButton(button, label) {
  const original = button.textContent;
  button.textContent = label;
  window.setTimeout(() => { button.textContent = original; }, 1600);
}

if (document.querySelector("[data-calculator]")?.dataset.calculator === "parental-leave-pay") {
  const fields = [...document.querySelectorAll(".parental-leave-pay-page [data-plp]")];
  const initial = new Map(fields.map((el) => [el, el.value]));
  fields.forEach((el) => {
    el.addEventListener("input", render);
    el.addEventListener("change", render);
  });

  $("resetLeavePayBtn").addEventListener("click", (event) => {
    initial.forEach((value, el) => { el.value = value; });
    render();
    flashButton(event.currentTarget, "초기화됨");
  });
  $("copyLeavePayLinkBtn").addEventListener("click", async (event) => {
    const button = event.currentTarget;
    try {
      await navigator.clipboard.writeText(pageAddress.href);
      flashButton(button, "링크 복사됨");
    } catch {
      flashButton(button, "복사 실패");
    }
  });

  render();
  shareInputs({
    wage: "leavePayMonthlyWage", months: "leavePayMonths", ext: "leavePayExtensionType", start: "leavePayStartMonth",
    mom: "sixMotherWage", dad: "sixFatherWage", m1: "sixMotherMonths", m2: "sixFatherMonths", child: "sixChildAgeMonths",
    used: "shortUsedMonths", net: "homeTakerNet", spouse: "homeSpouseNet", save: "homeSavings", birth: "homeBirth",
  });
}
