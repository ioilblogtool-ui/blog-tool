// 퇴직연금 DB·DC 비교 계산식 (DOM 없음, 금액 단위: 만원)
// 1년차 연봉이 현재 연봉이고, 다음 해부터 인상률이 붙는다.

/** DB: 마지막 해 연봉 ÷ 12 × 근속연수. n년차 연봉에는 인상이 n-1번 반영된다. */
export function calcDb(salary, years, growthPct) {
  if (years <= 0) return 0;
  return ((salary * (1 + growthPct / 100) ** (years - 1)) / 12) * years;
}

/** DC: 해마다 연봉 ÷ 12를 연말에 넣고 퇴직할 때까지 굴린다. */
export function calcDc(salary, years, growthPct, returnPct) {
  let total = 0;
  for (let y = 1; y <= years; y += 1) {
    total += ((salary * (1 + growthPct / 100) ** (y - 1)) / 12) * (1 + returnPct / 100) ** (years - y);
  }
  return total;
}

/** 만원 단위 숫자 → "1억 9,225만원" */
export function formatManwon(value) {
  const abs = Math.round(Math.abs(value));
  const eok = Math.floor(abs / 10000);
  const man = abs % 10000;
  const text = [eok ? `${eok.toLocaleString("ko-KR")}억` : "", man || !eok ? `${man.toLocaleString("ko-KR")}만` : ""].filter(Boolean).join(" ");
  return `${value < 0 && abs ? "-" : ""}${text}원`;
}
