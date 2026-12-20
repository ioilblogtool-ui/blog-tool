/**
 * money-personality-core.js — 돈 성격 테스트 채점과 지갑 그림
 * DOM·window 접근 금지. 브라우저, 빌드(유형 목록), 검사 스크립트가 함께 쓴다.
 */

/** 고른 답으로 기준별 점수를 낸다. scores[기준] = [0번 쪽, 1번 쪽] */
export function scoreAnswers(questions, picks) {
  const scores = [[0, 0], [0, 0], [0, 0]];
  picks.forEach((pick, i) => {
    const { axis, weight, options } = questions[i];
    scores[axis][options[pick].pole] += weight;
  });
  return scores;
}

/** 기준별 기울기. -1(0번 쪽) ~ 1(1번 쪽), 답이 없으면 0 */
export const leansOf = (scores) => scores.map(([a, b]) => (a + b === 0 ? 0 : (b - a) / (a + b)));

/** 유형 번호 = 나중(4) + 과감(2) + 그때그때(1) */
export const typeIndex = (scores) => scores.reduce((index, [a, b]) => index * 2 + (b > a ? 1 : 0), 0);

/** 유형 번호를 기준별 쪽으로 되돌린다. 5 → [1, 0, 1] */
export const polesOf = (index) => [(index >> 2) & 1, (index >> 1) & 1, index & 1];

/** 두 유형의 궁합. 같은 기준의 수와 기준별 설명 */
export function matchOf(axes, mine, friend) {
  const [a, b] = [polesOf(mine), polesOf(friend)];
  return {
    same: a.filter((pole, i) => pole === b[i]).length,
    lines: axes.map((axis, i) => (a[i] === b[i] ? axis.match.same[a[i]] : axis.match.different)),
  };
}

/** 유형 하나를 대표하는 지갑 그림 */
export const walletOfType = (index) => {
  const [later, bold, free] = polesOf(index).map((pole) => pole * 2 - 1);
  return drawWallet([later, bold, free]);
};

const bill = (x, y, turn) => `<g transform="translate(${x} ${y}) rotate(${turn})"><rect x="-38" y="-20" width="76" height="40" rx="4" fill="#8fd3a8"/><rect x="-32" y="-14" width="64" height="28" rx="2" fill="none" stroke="#2f7d54" stroke-width="2"/><circle r="9" fill="#2f7d54"/></g>`;
const coin = (x, y) => `<circle cx="${x}" cy="${y}" r="13" fill="#ffc93c"/><circle cx="${x}" cy="${y}" r="8" fill="none" stroke="#c98a00" stroke-width="2"/>`;

/**
 * 지갑 캐릭터 SVG 내용 (viewBox 0 0 360 330).
 * 돈이 날아가면 지금, 꽂혀 있으면 나중. 안전모는 안전, 선글라스와 망토는 과감.
 * 체크판은 계획대로, 풍선은 그때그때. 기울기가 0이면 해당 소품을 그리지 않는다.
 */
export function drawWallet([later, bold, free]) {
  const leather = later === 0 ? "#b98342" : later > 0 ? "#1d7a5c" : "#e2603a";
  const dark = later === 0 ? "#8f622c" : later > 0 ? "#125a43" : "#b5431f";
  let back = "";
  let front = "";

  if (bold > 0) back += `<path d="M108 140L52 286q64-22 128 0t128 0L252 140z" fill="#4a3aa7"/><path d="M180 286q64 22 128 0L252 140h-40z" fill="#37298a"/>`;
  if (later > 0) back += `${bill(150, 92, -90)}${bill(180, 78, -90)}${bill(212, 92, -90)}`;
  if (later < 0) back += `${bill(110, 70, -28)}${bill(266, 64, 24)}${bill(186, 92, 8)}${coin(206, 36)}${coin(316, 112)}`;

  if (bold < 0) front += `<path d="M118 122a62 52 0 0 1 124 0z" fill="#ffc93c"/><path d="M170 71h20v51h-20z" fill="#f2a900"/><rect x="104" y="116" width="152" height="14" rx="7" fill="#f2a900"/>`;
  front += bold > 0
    ? `<path d="M116 172h118" stroke="#14201c" stroke-width="6"/><rect x="120" y="166" width="48" height="30" rx="12" fill="#14201c"/><rect x="180" y="166" width="48" height="30" rx="12" fill="#14201c"/><path d="M130 174l10 0M190 174l10 0" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`
    : `<circle cx="146" cy="180" r="8" fill="#14201c"/><circle cx="202" cy="180" r="8" fill="#14201c"/><circle cx="149" cy="177" r="2.5" fill="#fff"/><circle cx="205" cy="177" r="2.5" fill="#fff"/>`;

  const holding = free < 0
    ? `<g transform="rotate(-8 50 206)"><rect x="18" y="168" width="64" height="82" rx="6" fill="#d8a45e"/><rect x="25" y="180" width="50" height="63" rx="2" fill="#fff"/><rect x="37" y="162" width="26" height="14" rx="4" fill="#5f6b66"/><path d="M31 194l5 5 8-9M31 211l5 5 8-9M31 228l5 5 8-9" stroke="#1d7a5c" stroke-width="3" fill="none"/><path d="M50 196h19M50 213h19M50 230h19" stroke="#b8c2bd" stroke-width="3"/></g>`
    : free > 0
      ? `<path d="M56 212q-14-40-4-82" stroke="#14201c" stroke-width="2.5" fill="none"/><path d="M46 132h12l-6-10z" fill="#c23b5b"/><ellipse cx="52" cy="88" rx="30" ry="37" fill="#e5577a"/><ellipse cx="42" cy="74" rx="6" ry="11" fill="#fff" opacity=".55"/>`
      : "";

  return `<ellipse cx="180" cy="306" rx="104" ry="10" opacity=".14"/>${back}
    <path d="M146 244v50M214 244v50" stroke="${dark}" stroke-width="14" stroke-linecap="round"/><path d="M128 298h22M210 298h22" stroke="#14201c" stroke-width="15" stroke-linecap="round"/>
    <path d="M96 196Q70 222 58 210" stroke="${dark}" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M264 196Q292 ${bold > 0 ? 190 : 226} ${bold > 0 ? "302 158" : "304 232"}" stroke="${dark}" stroke-width="13" fill="none" stroke-linecap="round"/>
    <rect x="90" y="122" width="180" height="134" rx="24" fill="${leather}"/><path d="M90 146a24 24 0 0 1 24-24h132a24 24 0 0 1 24 24v2H90z" fill="${dark}"/>
    <rect x="100" y="134" width="160" height="112" rx="16" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="7 6" opacity=".45"/>
    <path d="M238 204h32v34h-32a17 17 0 0 1 0-34z" fill="${dark}"/><circle cx="240" cy="221" r="7" fill="#ffc93c"/>
    <path d="M158 208q16 ${bold > 0 ? 10 : 16} 32 0" stroke="#14201c" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="126" cy="202" r="9" fill="#fff" opacity=".28"/><circle cx="216" cy="202" r="9" fill="#fff" opacity=".28"/>
    ${front}${holding}`;
}
