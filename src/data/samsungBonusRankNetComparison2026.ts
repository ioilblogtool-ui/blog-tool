import { estimateBonusNet } from "../../public/scripts/payroll-estimate-2026-core.js";
import {
  divisions,
  dsBonusRule,
  dsProfitScenarios,
  estimateDsSpecialBonus,
  formatTaiRate,
  rankPresets,
  taiRates2026,
} from "./samsungCompensation";

export const SAMSUNG_BONUS_RANK_NET_META = {
  slug: "samsung-bonus-rank-net-comparison-2026",
  title: "삼성전자 성과급 직급별 실수령액 비교 2026",
  h1: "삼성전자 성과급 직급별 실수령액 비교",
  eyebrow: "Samsung Bonus Net Pay",
  description:
    "2026년 5월 타결된 삼성전자 DS 특별경영성과급을 메모리·공통조직·시스템LSI 소속별로 나눠, 사원부터 부장까지 세전·세후 금액을 추정해 비교합니다.",
  dateModified: "2026-12-25",
};

const profitScenario = dsProfitScenarios[0];
const bonusPool = profitScenario.operatingProfit * dsBonusRule.poolRate;

const formatJo = (value: number) => `${(value / 1_000_000_000_000).toFixed(1)}조 원`;
const netOf = (annualSalary: number, bonus: number) => estimateBonusNet({ annualSalary, bonus }).net;

const formatWon = (value: number) => {
  if (value >= 100000000) {
    const eok = value / 100000000;
    return `${Number.isInteger(eok) ? eok.toFixed(0) : eok.toFixed(1)}억`;
  }

  return `${Math.round(value / 10000).toLocaleString("ko-KR")}만`;
};

const getDivision = (code: string) => divisions.find((division) => division.code === code);

/** 2026년 TAI 실제 지급률. DS는 메모리 기준 */
const getTaiRate = (divisionCode: string) => {
  const rate = taiRates2026.find(
    (row) => row.division === divisionCode && (divisionCode !== "DS" || row.dsUnit === "MEMORY"),
  );
  if (!rate) throw new Error(`2026년 TAI 지급률이 없는 사업부: ${divisionCode}`);
  return rate;
};

const rateNote = (divisionCode: string) => {
  const tai = getTaiRate(divisionCode);
  const opi = Math.round((getDivision(divisionCode)?.actual2026Rate ?? 0) * 100);
  return `OPI ${opi}% · TAI ${formatTaiRate(tai.firstHalf)} + ${formatTaiRate(tai.secondHalf)}`;
};

const featuredDivisions = [
  { code: "DS", label: "DS 메모리", note: rateNote("DS") },
  { code: "MX", label: "MX", note: rateNote("MX") },
  { code: "SUPPORT", label: "경영지원·삼성리서치", note: rateNote("SUPPORT") },
];

const calculateBonus = (salary: number, divisionCode: string) => {
  const division = getDivision(divisionCode);
  const opi = salary * (division?.actual2026Rate ?? 0);
  const taiRate = getTaiRate(divisionCode);
  const tai = (salary / 12) * (taiRate.firstHalf + taiRate.secondHalf);
  const gross = opi + tai;
  const net = netOf(salary, gross);

  return { opi, tai, gross, net };
};

const calculateAgreement = (salary: number, unitCode: string) => {
  const gross = estimateDsSpecialBonus(salary, unitCode);

  return { gross, net: netOf(salary, gross) };
};

export const rankRows = rankPresets.map((rank) => {
  const ds = calculateBonus(rank.defaultSalary, "DS");
  const mx = calculateBonus(rank.defaultSalary, "MX");
  const support = calculateBonus(rank.defaultSalary, "SUPPORT");
  const memory = calculateAgreement(rank.defaultSalary, "MEMORY");
  const common = calculateAgreement(rank.defaultSalary, "COMMON");
  const lsiFoundry = calculateAgreement(rank.defaultSalary, "LSI_FOUNDRY");

  return {
    rank: rank.label,
    salary: rank.defaultSalary,
    salaryText: formatWon(rank.defaultSalary),
    dsGrossText: formatWon(ds.gross),
    dsNetText: formatWon(ds.net),
    mxNetText: formatWon(mx.net),
    supportNetText: formatWon(support.net),
    memoryGrossText: formatWon(memory.gross),
    memoryNetText: formatWon(memory.net),
    commonGrossText: formatWon(common.gross),
    commonNetText: formatWon(common.net),
    lsiFoundryGrossText: formatWon(lsiFoundry.gross),
    lsiFoundryNetText: formatWon(lsiFoundry.net),
    monthlyNetText: formatWon(ds.net / 12),
  };
});

export const scenarioCards = featuredDivisions.map((division) => {
  const managerSalary = rankPresets.find((rank) => rank.code === "MANAGER")?.defaultSalary ?? 110000000;
  const result = calculateBonus(managerSalary, division.code);

  return {
    label: division.label,
    note: division.note,
    opiText: formatWon(result.opi),
    taiText: formatWon(result.tai),
    grossText: formatWon(result.gross),
    netText: formatWon(result.net),
  };
});

const perHeadText = (unitCode: string) => formatWon(estimateDsSpecialBonus(dsBonusRule.referenceSalary, unitCode));

export const agreementBasisText = `2026년 DS 영업이익 ${formatJo(profitScenario.operatingProfit)}(추정) 기준`;

export const agreementCards = [
  {
    label: "합의 상태",
    value: "타결",
    desc: "2026년 5월 27일 조합원 투표에서 찬성 73.7%로 가결됐습니다. 지급 조건은 확정이고, 개인별 금액은 추정입니다.",
  },
  {
    label: "DS 특별경영성과급 재원",
    value: "10.5%",
    desc: "DS 부문 영업이익의 10.5%이며 금액 상한이 없습니다. 연봉의 10.5%가 아닙니다. OPI와는 따로 계산합니다.",
  },
  {
    label: "배분 방식",
    value: "40 : 60",
    desc: "40%는 DS 전원이 나누고, 60%는 사업부별로 나눕니다. 2026년분은 메모리와 공통조직이 1 대 0.7로 나눈다고 봅니다.",
  },
  {
    label: "지급 형태",
    value: "자사주",
    desc: "세금과 보험료를 뺀 금액을 주식으로 줍니다. 1/3은 바로, 나머지는 1년·2년 뒤에 팔 수 있습니다.",
  },
];

export const heroKpis = [
  { label: "메모리 1인 추정", value: perHeadText("MEMORY"), desc: `${agreementBasisText}, 연봉 8,200만 원, 세전` },
  { label: "공통조직 1인 추정", value: perHeadText("COMMON"), desc: "같은 기준, OPI 별도" },
  { label: "시스템LSI·파운드리 1인 추정", value: perHeadText("LSI_FOUNDRY"), desc: "사업부 몫 60% 없이 공통 몫만 받는 경우" },
];

export const sourceLinks = [
  {
    title: "삼성전자 DART 공시",
    desc: "사업보고서와 직원 보수 현황을 확인할 때 참고하는 공식 공시",
    url: "https://dart.fss.or.kr/dsab002/main.do?autoSearch=true&textCrpNm=%EC%82%BC%EC%84%B1%EC%A0%84%EC%9E%90",
  },
  {
    title: "삼성전자 IR",
    desc: "사업부 실적과 재무자료를 확인할 수 있는 공식 투자자 관계 페이지",
    url: "https://www.samsung.com/sec/ir/",
  },
  {
    title: "국세청 근로소득 원천징수 안내",
    desc: "성과급이 근로소득으로 과세되는 구조를 확인할 때 참고",
    url: "https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?mi=2227&cntntsId=7708",
  },
  {
    title: "삼성전자 임금협약 가결 보도",
    desc: "2026년 5월 27일 투표 결과와 DS 특별경영성과급 지급 조건",
    url: "https://news.mtn.co.kr/news-detail/2026052710465440739",
  },
  {
    title: "특별경영성과급 지급 기준 보도",
    desc: "2026년 10월 사내 공지의 40 대 60 배분, 지급 시기, 주식 매도 제한",
    url: "https://www.sidae.com/article/2026100808522227529",
  },
  {
    title: "2026년 하반기 TAI 지급률 보도",
    desc: "12월 22일 공지된 사업부별 TAI 지급률과 상반기 비교",
    url: "https://www.etoday.co.kr/news/view/2664124",
  },
  {
    title: "DS 인원·배분 비율 보도",
    desc: "DS 부문 인원 추정치와 메모리·공통조직 1 대 0.7 배분",
    url: "https://www.sedaily.com/article/20046582",
  },
];

export const seoIntro = [
  "삼성전자 성과급은 같은 회사 안에서도 사업부와 연봉, 지급 시점에 따라 금액이 크게 달라집니다. 2026년에는 5월 27일 타결된 임금협약으로 DS 부문에 특별경영성과급이 새로 생겨, 기존 OPI·TAI만 볼 때와 결과가 완전히 달라졌습니다.",
  "이 리포트는 삼성전자 성과급 계산기에서 쓰는 추천 연봉을 바탕으로 사원·대리·과장·차장·부장의 성과급을 세전과 세후로 비교합니다. 특별경영성과급은 전 직원이 똑같이 나누는 돈이 아니라 DS 부문만 받으며, 메모리·공통조직·시스템LSI·파운드리 가운데 어디 소속인지에 따라 몇 배까지 차이가 납니다.",
  `재원은 DS 영업이익의 10.5%입니다. 2026년 DS 영업이익을 ${formatJo(profitScenario.operatingProfit)}으로 추정하면 약 ${formatJo(bonusPool)}입니다. 이 가운데 40%는 DS 직원 약 7만 8,000명이 나누고, 60%는 사업부별로 나눕니다. 1~3분기 DS 영업이익만 249.4조 원이라 2026년 지급 조건인 200조 원은 이미 넘었습니다.`,
  "특별경영성과급은 현금이 아니라 삼성전자 주식으로 받습니다. 세금과 보험료를 뺀 금액을 주식으로 주고, 3분의 1은 바로 팔 수 있지만 나머지는 1년과 2년이 지나야 팔 수 있습니다. 지급은 2027년 3월 말에서 4월 초로 예정돼 있고, 사업부별 최종 지급률은 2월에 안내될 예정입니다.",
  "합의 조건은 확정됐지만 이 페이지의 개인별 금액은 추정입니다. 4분기 실적, 사업부별 지급률, 실제 인원에 따라 달라집니다. DX와 CSS 소속은 특별경영성과급 대신 자사주 600만 원을 한 번 받으므로, 아래 OPI·TAI 표를 함께 보세요.",
];

export const seoCriteria = [
  "직급별 연봉은 비교계산소가 정한 추천값이며, 삼성전자 공식 직급별 연봉표가 아닙니다.",
  `특별경영성과급은 ${agreementBasisText}으로, 재원 10.5% 중 40%는 DS 7만 8,000명, 60%는 메모리 2만 8,000명과 공통조직 3만 명이 1 대 0.7로 나눈다고 계산했습니다. 인원은 보도 추정치입니다.`,
  "개인별 금액은 1인 평균을 연봉 8,200만 원 기준으로 보고 연봉에 비례해 조정했습니다. 조합 추정치에 맞춘 가정입니다.",
  "OPI는 2026년 초 사업부별 지급률, TAI는 2026년 상·하반기 실제 지급률입니다. 연봉을 12로 나눈 금액을 월 기본급으로 보고 메모리 2개월분(100%+100%), MX와 경영지원·삼성리서치 0.75개월분(50%+25%)을 적용했습니다. 경영지원·삼성리서치의 OPI 36%는 보도된 34~39%의 중간값입니다. 특별경영성과급 표에는 OPI와 TAI가 들어 있지 않습니다.",
  "세후 금액은 2026년 세율과 보험료율로, 연봉에 해당 성과급만 더했을 때 늘어나는 세금과 보험료를 뺀 추정입니다. 부양가족 없는 1인 기준이며, OPI까지 함께 받으면 세율이 더 높아질 수 있습니다.",
];

export const faq = [
  {
    question: "삼성전자 2026년 성과급 합의는 확정됐나요?",
    answer:
      "네. 2026년 5월 27일 조합원 투표에서 찬성 73.7%로 가결됐습니다. DS 영업이익의 10.5%를 재원으로 쓴다는 조건은 확정이지만, 개인별 금액은 연간 실적과 사업부별 지급률이 나와야 정해집니다.",
  },
  {
    question: "특별경영성과급은 DS 직원이면 모두 똑같이 받나요?",
    answer:
      "아닙니다. 재원의 40%는 DS 전원이 나누지만, 60%는 사업부별로 나눕니다. 그래서 메모리가 가장 많고 공통조직, 시스템LSI·파운드리 순으로 적어집니다.",
  },
  {
    question: "삼성전자 성과급 직급별 실수령액은 공식 금액인가요?",
    answer:
      "아닙니다. 추천 연봉과 보도된 배분 기준, 영업이익 전망을 조합한 추정입니다. 실제 지급액은 사업부, 개인 평가, 세금 조건에 따라 달라집니다.",
  },
  {
    question: "세후 금액은 어떻게 계산하나요?",
    answer:
      "연봉만 받을 때와 연봉에 성과급을 더해 받을 때의 1년 세금과 보험료 차이를 빼서 구합니다. 2026년 세율과 보험료율, 부양가족 없는 1인 기준입니다. 성과급이 클수록 높은 세율이 적용돼 남는 비율이 줄어듭니다.",
  },
  {
    question: "자사주 지급이면 현금 성과급과 같은가요?",
    answer:
      "같지 않습니다. 3분의 1만 바로 팔 수 있고 나머지는 1년, 2년 뒤에 팔 수 있어서 그사이 주가에 따라 실제 가치가 달라집니다. 이 페이지의 세후 금액은 지급 시점 가치입니다.",
  },
  {
    question: "내 연봉 기준으로 다시 계산할 수 있나요?",
    answer:
      "네. 삼성전자 성과급 계산기에서 '2026 합의' 기준을 고르고 사업부, DS 소속, 연봉, 영업이익 가정을 바꾸면 내 조건에 가까운 금액을 볼 수 있습니다.",
  },
];

export const relatedLinks = [
  { href: "/tools/samsung-bonus/", label: "삼성전자 성과급 계산기" },
  { href: "/tools/bonus-after-tax-calculator/?company=samsung", label: "성과급 세후 실수령액 계산기" },
  { href: "/reports/samsung-ds-bonus-calculation-guide/", label: "삼성전자 DS 성과급 계산 기준" },
  { href: "/tools/semiconductor-bonus-comparison/", label: "반도체 성과급 비교 계산기" },
];
