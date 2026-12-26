// 최근 환율을 받아 계산기의 기본 환율로 넣는다. 받지 못하면 페이지에 적힌 기본값을 그대로 쓴다.
// 계산기가 주소를 고쳐 쓰기 전에 처음 열린 주소를 읽어 둔다
const opened = new URLSearchParams(globalThis.pageAddress?.search ?? "");
const UNITS = { USD: "1달러", JPY: "100엔", EUR: "1유로", GBP: "1파운드", AUD: "1호주달러", SGD: "1싱가포르달러", THB: "1바트", PHP: "1페소", VND: "100동", TWD: "1대만달러" };
const PER_100 = ["JPY", "VND"];

export const roundRate = (value) => Number(value.toPrecision(4));

export function rateSource({ date, source }) {
  const [, month, day] = date.split("-").map(Number);
  return `${month}월 ${day}일, ${source} 자료`;
}

export function rateNote(code, rate) {
  const amount = roundRate(rate.krw * (PER_100.includes(code) ? 100 : 1)).toLocaleString("ko-KR", { maximumFractionDigits: 3 });
  return `최근 환율: ${UNITS[code]} ${amount}원 (${rateSource(rate)})`;
}

let pending;
const loadRates = () => (pending ??= fetch("/api/exchange-rates", { signal: AbortSignal.timeout(6000) })
  .then((response) => (response.ok ? response.json() : null))
  .then((body) => (body?.rates?.USD?.krw > 0 ? body.rates : null))
  .catch(() => null));

/**
 * input: 환율 입력칸, param: 공유 주소에서 환율을 담는 이름, note: 안내 문구를 넣을 요소
 * apply(rates, keep): keep 이 참이면 공유 주소나 직접 입력한 환율이 있으니 입력칸을 바꾸지 않는다
 */
export function useTodayRates({ input, param, note, code = "USD", apply }) {
  let keep = Boolean(param && opened.get(param));
  input?.addEventListener("input", () => { keep = true; });
  loadRates().then((rates) => {
    if (!rates) return;
    if (note) note.textContent = rateNote(code, rates[code]);
    apply(rates, keep);
  });
}
