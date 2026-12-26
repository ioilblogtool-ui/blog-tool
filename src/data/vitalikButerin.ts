// 비탈릭 부테린 리포트 데이터. 검색 제외 페이지(noindexPaths.ts)다.
// 이더리움 가격과 환율은 이더리움 연도별 리포트 값을 그대로 쓴다. (scripts/check-vitalik-buterin.mjs 가 검사)
import { ETH_AS_OF, ethereumReturnRows, ethereumSummary, formatUsd } from "./ethereumHistoricalReturns20152026.ts";

/** 아캄(Arkham)이 부테린의 것으로 표시한 공개 지갑 합계 */
export const VB_HOLDINGS = {
  /** 2025년 말. 24/7 월스트리트 2026-11-12 보도 */
  end2025Eth: 240_010,
  /** 2026년 2월 코인텔레그래프, 5월 기준 24/7 월스트리트 보도 */
  latestEth: 224_000,
  latestAsOf: "2026년 5월",
  /** 2026년 1월 개인 자금에서 떼어 두겠다고 밝힌 물량 */
  pledgedEth: 16_384
};

const row2025 = ethereumReturnRows.find((row) => row.year === 2025)!;
const row2026 = ethereumReturnRows.find((row) => row.year === 2026)!;
const birthYear = 1994;
const age = 2026 - birthYear; // 생일이 1월 31일이라 2026년 2월부터 한 해 동안 같은 값

export const VB_VALUE_ROWS = [
  { label: "2025년 말", eth: VB_HOLDINGS.end2025Eth, price: row2025.end, krw: VB_HOLDINGS.end2025Eth * row2025.endKrw },
  { label: ETH_AS_OF, eth: VB_HOLDINGS.latestEth, price: ethereumSummary.price, krw: VB_HOLDINGS.latestEth * row2026.endKrw }
].map((row) => ({ ...row, usd: row.eth * row.price }));

const [before, now] = VB_VALUE_ROWS;
/** 추정치라 억 원 단위까지만 쓴다 */
const formatKrw = (krw: number) => {
  const eok = Math.round(krw / 100_000_000);
  const jo = Math.floor(eok / 10_000);
  return jo ? `${jo}조 ${(eok % 10_000).toLocaleString("ko-KR")}억 원` : `${eok.toLocaleString("ko-KR")}억 원`;
};
const eokUsd = (usd: number) => `${(usd / 100_000_000).toFixed(1)}억 달러`;
const man = (eth: number) => `${(eth / 10_000).toFixed(1).replace(/\.0$/, "")}만`;
const dropPct = Math.round((1 - now.usd / before.usd) * 100);

export { eokUsd, formatKrw, formatUsd };

export const VB_KPI = [
  { label: "공개 지갑의 이더리움", value: `약 ${man(now.eth)} 개`, note: `${VB_HOLDINGS.latestAsOf} 집계, 아캄` },
  { label: "지금 가격으로 환산", value: `약 ${formatKrw(now.krw)}`, note: `${eokUsd(now.usd)} · 1개 ${formatUsd(now.price)}` },
  { label: "2025년 말과 비교", value: `−${dropPct}%`, note: `${eokUsd(before.usd)}에서 줄어듦` },
  { label: "나이", value: `${age}세`, note: "1994년 1월 31일생" }
];

export const VB_META = {
  slug: "vitalik-buterin-ethereum-creator",
  title: "비탈릭 부테린 재산과 이더리움 이야기",
  seoTitle: `비탈릭 부테린 재산 2026 | 이더리움 ${man(now.eth)} 개 얼마일까`,
  seoDescription: `비탈릭 부테린이 가진 이더리움은 약 ${man(now.eth)} 개, ${ETH_AS_OF} 가격으로 약 ${formatKrw(now.krw)}입니다. 보유량 변화와 기부 내역, 이더리움을 만든 과정까지 정리했습니다.`,
  description: `이더리움을 만든 비탈릭 부테린의 공개 지갑에는 약 ${man(now.eth)} 개의 이더리움이 있습니다. ${ETH_AS_OF} 가격으로 약 ${formatKrw(now.krw)}입니다. 보유량이 왜 줄었는지, 어디에 기부했는지 함께 정리했습니다.`,
  updatedAt: "2026-12-26",
  dataNote: `보유량은 블록체인 분석회사 아캄이 부테린의 것으로 표시한 지갑만 더한 추정치입니다. 알려지지 않은 지갑과 다른 재산은 들어 있지 않고, ${VB_HOLDINGS.latestAsOf} 뒤의 변화도 반영되지 않았습니다.`
};

export const VB_DONATIONS = [
  { year: "2018년", to: "SENS 연구재단 (노화 연구)", amount: "240만 달러", note: "이더리움으로 기부" },
  { year: "2021년 5월", to: "인도 코로나19 구호 기금 (크립토 릴리프)", amount: "약 11억 4천만 달러", note: "선물받은 시바이누 코인 50조 개와 이더리움 500개의 당시 시세" },
  { year: "2021년 5월", to: "생명의미래연구소 (FLI)", amount: "약 6억 6,500만 달러", note: "당시 시세 기준" },
  { year: "2022년 4월", to: "우크라이나 지원 단체 두 곳", amount: "약 500만 달러", note: "이더리움 1,500개를 750개씩 나눠 전달" },
  { year: "2025년 11월", to: "보안 메신저 심플엑스·세션", amount: "약 76만 달러", note: "이더리움으로 기부" }
];

export const VB_TIMELINE = [
  { date: "1994년", title: "러시아 콜롬나에서 태어남", detail: "여섯 살 때 가족과 함께 캐나다로 이민했습니다." },
  { date: "2011년", title: "비트코인을 알게 됨", detail: "17세 때 아버지에게 비트코인을 처음 들었습니다. 같은 해 미하이 알리시와 함께 비트코인 매거진을 만들었습니다." },
  { date: "2013년 11월", title: "19세에 이더리움 백서 공개", detail: "돈을 주고받는 것뿐 아니라 여러 프로그램을 돌릴 수 있는 블록체인을 제안했습니다." },
  { date: "2014년", title: "대학을 그만두고 개발에 전념", detail: "틸 펠로우십으로 10만 달러를 지원받고 워털루대를 중퇴했습니다. 7월부터 42일 동안 이더리움을 미리 팔아 개발비를 모았습니다." },
  { date: "2015년 7월 30일", title: "이더리움 가동", detail: "첫 버전인 프런티어가 열렸습니다. 부테린은 21세였습니다." },
  { date: "2016년", title: "더다오 해킹과 분리", detail: "투자 모임 더다오에서 이더리움 360만 개 이상이 빠져나갔습니다. 피해를 되돌리는 쪽으로 규칙을 바꾸면서, 반대한 사람들은 이더리움 클래식으로 갈라졌습니다." },
  { date: "2021년 5월", title: "시바이누 코인을 태우고 기부", detail: "개발자들이 홍보하려고 보낸 시바이누 코인 가운데 약 410조 개를 아무도 못 쓰는 주소로 보내 없앴습니다. 일부는 인도 구호 기금 등에 기부했습니다." },
  { date: "2022년 9월 15일", title: "채굴을 없앤 더 머지", detail: "컴퓨터로 채굴하는 대신 이더리움을 맡긴 사람이 거래를 확인하는 방식으로 바꿨습니다." },
  { date: "2026년 1~2월", title: "보유량 약 1만 7천 개 감소", detail: `이더리움 ${VB_HOLDINGS.pledgedEth.toLocaleString("ko-KR")}개(당시 약 4,500만 달러)를 개인정보 보호 기술 등에 쓰겠다고 밝힌 뒤 보유량이 줄었습니다.` }
];

export const VB_COFOUNDERS = [
  "비탈릭 부테린",
  "앤서니 디 이오리오",
  "찰스 호스킨슨 (뒤에 카르다노 창업)",
  "미하이 알리시",
  "아미르 체트리트",
  "조지프 루빈 (컨센시스 창업)",
  "개빈 우드 (뒤에 폴카닷 창업)",
  "제프리 윌크"
];

export const VB_ROADMAP = [
  { phase: "더 머지", status: "완료", year: "2022년 9월", detail: "채굴을 없애 전력 사용량이 약 99.95% 줄었습니다." },
  { phase: "덴쿤", status: "완료", year: "2024년 3월", detail: "이더리움 위에서 돌아가는 보조 네트워크(레이어2)의 비용을 낮췄습니다." },
  { phase: "펙트라", status: "완료", year: "2025년 5월", detail: "검증자 하나에 최대 2,048개까지 맡길 수 있게 됐습니다." },
  { phase: "푸사카", status: "완료", year: "2025년 12월", detail: "12월 3일에 적용된 가장 최근의 큰 업그레이드입니다." },
  { phase: "글램스터담", status: "예정", year: "2027년 1월 26일 목표", detail: "시험망에서 확인하고 있습니다. 날짜는 바뀔 수 있습니다." },
  { phase: "헤고타", status: "예정", year: "2027년", detail: "양자컴퓨터에 대비한 열쇠 등록 등이 논의되고 있습니다. 날짜와 내용은 확정되지 않았습니다." }
];

export const VB_VS_SATOSHI = [
  { category: "만든 것", satoshi: "비트코인 (2009년 가동)", vitalik: "이더리움 (2015년 가동)" },
  { category: "신원", satoshi: "지금도 알려지지 않음", vitalik: "실명으로 활동" },
  { category: "목적", satoshi: "은행 없이 주고받는 돈", vitalik: "여러 프로그램을 돌리는 블록체인" },
  { category: "발행량", satoshi: "최대 2,100만 개", vitalik: "정해진 한도 없음" },
  { category: "보유량", satoshi: "약 110만 개로 추정", vitalik: `공개 지갑에 약 ${man(now.eth)} 개` },
  { category: "지금 역할", satoshi: "2011년쯤 이후 활동 없음", vitalik: "이더리움 연구와 방향 제시" }
];

export const VB_INTRO = [
  `비탈릭 부테린의 재산 가운데 밖에서 확인할 수 있는 것은 공개 지갑의 이더리움입니다. 아캄 집계로 약 ${now.eth.toLocaleString("ko-KR")}개이고, ${ETH_AS_OF} 가격 ${formatUsd(now.price)}를 곱하면 ${eokUsd(now.usd)}, 원화로 약 ${formatKrw(now.krw)}입니다. 다른 재산이나 알려지지 않은 지갑은 알 수 없어 전체 순자산과는 다릅니다.`,
  `2025년 말에는 ${before.eth.toLocaleString("ko-KR")}개를 가지고 있었고, 그때 가격으로 ${eokUsd(before.usd)}였습니다. 1년 사이 평가액이 ${dropPct}% 줄었는데, 판 물량보다 가격이 떨어진 영향이 훨씬 큽니다. 두 시점 사이에 개수는 약 ${Math.round((1 - now.eth / before.eth) * 100)}% 줄었고 이더리움 가격은 약 ${Math.round((1 - now.price / before.price) * 100)}% 내렸습니다. 환율도 달라져 원화로 본 감소폭은 조금 다릅니다.`,
  "기부 금액을 볼 때는 당시 시세라는 점을 기억해야 합니다. 2021년 시바이누 코인 기부는 10억 달러가 넘는 규모로 알려졌지만, 한꺼번에 팔 수 있는 양이 아니었습니다. 부테린은 2026년 3월 실제로 현금이 된 금액은 5억 달러 정도라고 설명했습니다. 그래서 기부액을 모두 더한 숫자는 싣지 않았습니다.",
  "부테린은 이더리움을 만든 여덟 명 가운데 한 명이고, 지금도 연구 글을 쓰며 방향을 제시합니다. 다만 업그레이드는 혼자 정하지 않고 여러 개발팀이 회의에서 함께 정하고 만듭니다. 이 페이지는 인물과 기술의 흐름을 이해하기 위한 자료이며, 이더리움을 사거나 팔라는 뜻이 아닙니다."
];

export const VB_FAQ = [
  { question: "비탈릭 부테린의 재산은 얼마인가요?", answer: `공개 지갑의 이더리움만 따지면 ${ETH_AS_OF} 가격으로 약 ${formatKrw(now.krw)}(${eokUsd(now.usd)})입니다. 전체 재산은 공개된 적이 없습니다.` },
  { question: "비탈릭 부테린은 몇 살에 이더리움을 만들었나요?", answer: "19세였던 2013년 11월에 백서를 공개했고, 21세였던 2015년 7월 30일에 이더리움이 가동됐습니다." },
  { question: "비탈릭은 왜 이더리움을 팔았나요?", answer: `2026년 1월에 ${VB_HOLDINGS.pledgedEth.toLocaleString("ko-KR")}개를 개인정보 보호 기술과 공개 하드웨어·소프트웨어에 쓰겠다고 밝혔고, 언론은 2월 매도를 이 계획과 연결해 보도했습니다.` },
  { question: "시바이누 코인은 어떻게 됐나요?", answer: "2021년 5월에 약 410조 개를 없애고, 50조 개 이상을 인도 코로나19 구호 기금에 기부했습니다. 당시 시세로 기부액은 약 11억 4천만 달러였습니다." },
  { question: "더 머지는 무엇인가요?", answer: "2022년 9월 15일 이더리움이 채굴을 그만두고, 이더리움을 맡긴 사람이 거래를 확인하는 방식으로 바꾼 일입니다. 이더리움 재단 사이트는 전력 사용량이 약 99.95% 줄었다고 설명합니다." }
];

export const VB_CRITERIA = [
  "보유량: 아캄 집계를 인용한 코인텔레그래프(2026년 2월 24일)와 24/7 월스트리트(2026년 11월 12일) 보도",
  `가격과 환율: 코인 메트릭스 일별 가격, ${ETH_AS_OF} 기준 (이더리움 연도별 리포트와 같은 값)`,
  "기부: 테크크런치·포천 보도와 영문 위키백과. 금액은 모두 기부 당시 시세",
  "이더리움 연혁과 업그레이드: ethereum.org (2026년 12월 확인)"
];

export const VB_RELATED_LINKS = [
  { href: "/reports/ethereum-historical-returns-2015-2026/", label: "이더리움 연도별 가격과 수익률", desc: "2015년부터 해마다 얼마였는지" },
  { href: "/reports/satoshi-nakamoto-bitcoin-creator/", label: "사토시 나카모토 이야기", desc: "비트코인을 만든 사람은 누구일까" },
  { href: "/reports/bitcoin-annual-return-history/", label: "비트코인 연도별 가격과 수익률", desc: "2011년부터 해마다 얼마였는지" }
];
