import { shareInputs } from "./form-share-url.js?v=20261226b";
import { LEAVE_PAY_PHASES, allowedLeaveMonths, estimateLeavePay, leavePayForMonth } from "./parental-leave-pay-core.js?v=20261207";

const $ = (id) => document.getElementById(id);

// ── 월별 막대: 초록은 받는 급여, 점선은 평소 월급보다 줄어든 만큼 ─────────────
function renderMonths(wage, rows) {
  const list = $("leavePayMonthsChart");
  if (!list) return;
  const max = Math.max(1, wage, ...rows.map((r) => r.pay));
  list.innerHTML = rows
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
function renderPhases(wage, months) {
  const body = $("leavePayPhases");
  if (!body) return;
  let from = 1;
  body.innerHTML = LEAVE_PAY_PHASES.map((phase) => {
    const start = from;
    const end = Math.min(phase.untilMonth, months);
    from = phase.untilMonth + 1;
    if (start > months) return "";
    const r = leavePayForMonth(wage, start);
    const status =
      r.status === "cap" ? `상한 적용, 월급 ${formatKoreanAmount(wage)}` : r.status === "min" ? "하한 70만원 적용" : "상한 미적용";
    return `<tr>
        <th scope="row">${start === end ? start : `${start}~${end}`}개월<span>통상임금 ${r.ratio}, 상한 ${r.cap / 10000}만원</span></th>
        <td><strong>${formatKoreanAmount(r.pay)}</strong><span>${status}</span></td>
      </tr>`;
  }).join("");
}

function formatWon(value) {
  return `${new Intl.NumberFormat("ko-KR").format(Math.round(Number(value || 0)))}원`;
}

function formatKoreanAmount(value) {
  const amount = Math.round(Number(value || 0));
  const eok = Math.floor(amount / 100000000);
  const man = Math.floor((amount % 100000000) / 10000);

  if (eok > 0 && man > 0) return `${eok}억 ${new Intl.NumberFormat("ko-KR").format(man)}만원`;
  if (eok > 0) return `${eok}억원`;
  return `${new Intl.NumberFormat("ko-KR").format(man)}만원`;
}

function formatPercent(value) {
  return `${(Number(value || 0) * 100).toFixed(1)}%`;
}

function flashButton(button, label) {
  if (!button) return;
  const original = button.textContent;
  button.textContent = label;
  window.setTimeout(() => {
    button.textContent = original;
  }, 1600);
}

function resetLeavePayForm() {
  $("leavePayMonthlyWage").value = "2500000";
  $("leavePayMonths").value = "12";
  $("leavePayExtensionType").value = "NONE";
  $("leavePayUser").value = "MOTHER";
  $("leavePayStartMonth").value = "0";
  renderParentalLeavePay();
}

const STATUS_LABEL = { cap: "상한 적용", min: "하한 적용", none: "미적용" };

function renderParentalLeavePay() {
  const monthlyWage = Number($("leavePayMonthlyWage").value || 0);
  const requestedLeaveMonths = Number($("leavePayMonths").value || 12);
  const extensionType = $("leavePayExtensionType").value;
  const leaveUser = $("leavePayUser").value;
  const startMonth = Number($("leavePayStartMonth").value || 0);
  const effectiveMonths = Math.min(requestedLeaveMonths, allowedLeaveMonths(extensionType));

  $("leavePayMonthlyWageHint").textContent = formatKoreanAmount(monthlyWage);

  // 시작 시점은 자녀 개월 수 표시에만 쓰이며 급여 구간(휴직 1~3·4~6·7개월~)은 휴직 시작부터 센다
  const result = estimateLeavePay(monthlyWage, effectiveMonths);
  const allowanceLabel = extensionType === "NONE" ? "12개월" : "18개월";

  $("leavePayTotalSummary").textContent = formatKoreanAmount(result.total);
  $("leavePayAverageSummary").textContent = formatKoreanAmount(result.average);
  $("leavePayReplacementSummary").textContent = formatPercent(result.replacementRate);
  $("leavePayAllowanceSummary").textContent = allowanceLabel;
  const minNote = result.minCount > 0 ? ` · 하한 적용 ${result.minCount}개월` : "";
  $("leavePaySummaryNote").textContent = `${leaveUser === "MOTHER" ? "엄마" : "아빠"} 기준 · 요청 ${requestedLeaveMonths}개월 / 반영 ${effectiveMonths}개월 · 상한 적용 ${result.cappedCount}개월${minNote}`;

  $("leavePayTotalLabel").textContent = `${effectiveMonths}개월 동안 받는 돈`;
  renderMonths(monthlyWage, result.rows);
  renderPhases(monthlyWage, effectiveMonths);

  $("leavePayTable").innerHTML = result.rows
    .map((row) => `
      <tr>
        <td>휴직 ${row.month}개월차 (자녀 ${startMonth + row.month}개월)</td>
        <td>${row.ratio}</td>
        <td>${formatWon(row.cap)}</td>
        <td>${formatWon(row.pay)}</td>
        <td>${STATUS_LABEL[row.status]}</td>
      </tr>
    `)
    .join("");
}

const page = document.querySelector("[data-calculator]")?.dataset.calculator;

if (page === "parental-leave-pay") {
  ["leavePayMonthlyWage", "leavePayMonths", "leavePayExtensionType", "leavePayUser", "leavePayStartMonth"].forEach((id) => {
    const element = $(id);
    element?.addEventListener("input", renderParentalLeavePay);
    element?.addEventListener("change", renderParentalLeavePay);
  });

  $("resetLeavePayBtn")?.addEventListener("click", () => {
    resetLeavePayForm();
    flashButton($("resetLeavePayBtn"), "초기화됨");
  });

  $("copyLeavePayLinkBtn")?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      flashButton($("copyLeavePayLinkBtn"), "링크 복사됨");
    } catch {
      flashButton($("copyLeavePayLinkBtn"), "복사 실패");
    }
  });

  renderParentalLeavePay();
  shareInputs({ wage: "leavePayMonthlyWage", months: "leavePayMonths", ext: "leavePayExtensionType", who: "leavePayUser", start: "leavePayStartMonth" });
}
