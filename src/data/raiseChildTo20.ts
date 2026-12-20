// 아이 스무 살까지 키우기 (/play/raise-child-to-20/)
// 설계: docs/design/202612/raise-child-to-20-design.md
// 가격은 기존 데이터 파일에서 불러온다. 이 파일에 직접 적은 금액은 게임용 추정값이며 estimated 로 표시한다.
// scripts/check-raise-child-to-20.mjs 가 Node 로 직접 읽으므로 import 에 .ts 확장자를 붙인다.
import { BRANDS as FORMULAS, MONTHLY_USAGE_RANGES as FORMULA_USAGE } from "./formulaCost.ts";
import { BRANDS as DIAPERS, MONTHLY_USAGE_RANGES as DIAPER_USAGE } from "./diaperCost.ts";
import { ITEM_IDS, ITEM_PRICE_TABLE, type Grade } from "./newbornEssentialsFullsetCost2026.ts";
import { PC_HERO_STATS } from "./postpartumCenter2026.ts";
import { OPTION_COSTS, PARTY_TYPE_PRESETS } from "./firstBirthdayPartyCost.ts";
import { DVB_SITTER_WAGE_PRESETS } from "./daycareVsBabysitterCost2026.ts";
import { INSTITUTIONS } from "./englishKindergartenVsRegularCost2026.ts";
import { SCHOOL_LEVEL_STATS } from "./highSchoolPrivateEducationCost2026.ts";
import { TUITION_AVERAGE_2026, TUITION_NATIONAL_2026, TUITION_PRIVATE_2026 } from "./universityTuition2026.ts";
import { RESIDENCE_PRESETS } from "./universityHousingCost2026.ts";
import { CBC_POLICY_BY_ID } from "./childbirthBenefitsChanges2027.ts";

export type SpendMode = "monthly" | "spread" | "once" | "yearly";
export type GameOption = { name: string; quip: string; value: number; estimated?: boolean };
export type GameQuestion = {
  id: string; label: string; category: number; from: number; to: number; mode: SpendMode;
  /** 조사 평균 양육비에 들어 있지 않다고 보고 따로 더하는 지출 */
  outsideSurvey?: boolean;
  /** 이 선택을 하면 가정보육 추가 지원을 받는다 */
  homeCareOption?: number;
  ageLabel: string; question: string; basis: string; options: GameOption[];
};

const man = (won: number) => won / 10000;
const must = <T>(value: T | undefined | null, name: string): T => {
  if (value === undefined || value === null) throw new Error(`[raise-child-to-20] 기준값 없음: ${name}`);
  return value;
};
const DAYS_PER_MONTH = 30;

// ── 분유: 월령별 사용량 × 100g 가격 (첫 12개월) ──
const formulaGrams = Array.from({ length: 12 }, (_, m) =>
  must(FORMULA_USAGE.find((r) => m >= r.monthStart && m <= r.monthEnd), `분유 ${m}개월`).dailyGrams * DAYS_PER_MONTH,
).reduce((a, b) => a + b, 0);
const lowMidHigh = (prices: number[]) => {
  const sorted = [...prices].sort((a, b) => a - b);
  return [sorted[0], sorted[Math.floor(sorted.length / 2)], sorted[sorted.length - 1]];
};
const formulaYear = lowMidHigh(FORMULAS.map((b) => b.defaultPricePer100g)).map((price) => man((price * formulaGrams) / 100));

// ── 기저귀: 첫해는 월령별 장수, 둘째 해는 하루 5장 가정 ──
const diaperCount = Array.from({ length: 24 }, (_, m) =>
  (m < 12 ? must(DIAPER_USAGE.find((r) => m >= r.monthStart && m <= r.monthEnd), `기저귀 ${m}개월`).dailyCount : 5) * DAYS_PER_MONTH,
).reduce((a, b) => a + b, 0);
const diaperTwoYears = lowMidHigh(DIAPERS.map((b) => b.defaultPricePerUnit)).map((price) => man(price * diaperCount));

const gearSet = (grade: Grade) => man(ITEM_IDS.reduce((total, id) => total + ITEM_PRICE_TABLE[id][grade], 0));
const postpartum = (label: string) => {
  const text = must(PC_HERO_STATS.find((s) => s.label === label), label).value;
  const value = Number.parseFloat(text);
  if (!Number.isFinite(value) || !text.endsWith("만원")) throw new Error(`[raise-child-to-20] 조리원 금액 형식: ${text}`);
  return value;
};
const party = (id: string, tier: "value" | "standard" | "premium" | null) => {
  const p = must(PARTY_TYPE_PRESETS.find((x) => x.id === id), id);
  const options = tier ? Object.values(OPTION_COSTS).reduce((total, group) => total + group[tier].value, 0) : 0;
  const guests = Math.max(p.defaultGuestCount, p.defaultGuaranteedCount);
  return man(guests * (p.defaultMealPrice + p.defaultReplyGiftUnitPrice) + p.defaultVenuePackageCost + options);
};
const SITTER_WEEKLY_HOURS = 20;
const sitterMonthly = man((must(DVB_SITTER_WAGE_PRESETS.find((p) => p.id === "private"), "시터 시급").hourlyWage * SITTER_WEEKLY_HOURS * 52) / 12);
const kindergarten = (id: string) => {
  const k = must(INSTITUTIONS.find((x) => x.id === id), id);
  return man(k.monthlyNetFee + k.extraMonthlyCost);
};
const school = (level: string) => man(must(SCHOOL_LEVEL_STATS.find((s) => s.level === level), level).allStudentsAverage);
const studio = must(RESIDENCE_PRESETS.find((r) => r.monthlyHousingDefault === Math.max(...RESIDENCE_PRESETS.map((x) => x.monthlyHousingDefault))), "자취");
const policyAmount = (id: string, birthOrder: string | null, region: string | null) =>
  man(must(must(CBC_POLICY_BY_ID[id]?.amounts.value, id).find((a) => a.birthOrder === birthOrder && a.region === region), id).amountWon);

export const CATEGORIES = ["기본 생활", "아기용품·행사", "돌봄·유치원", "사교육", "대학"];

// 2021년 가족과 출산 조사, 자녀 1명당 월평균 양육비
export const STAGES = [
  { label: "영유아 (만 0~5세)", from: 0, to: 72, average: 60.6 },
  { label: "초등학생 (만 6~11세)", from: 72, to: 144, average: 78.5 },
  { label: "중·고등학생 (만 12~17세)", from: 144, to: 216, average: 91.8 },
  { label: "대학생 (만 18~19세)", from: 216, to: 240, average: 73.6 },
];

export const QUESTIONS: GameQuestion[] = [
  { id: "postpartum", label: "산후조리", category: 1, from: 0, to: 1, mode: "once", outsideSurvey: true, ageLabel: "태어난 날", question: "산후조리는 어디서 할까요?", basis: "산후조리원 2주 평균 시세", options: [
    { name: "집에서 가족과", quip: "미역국은 아빠 담당", value: 100, estimated: true },
    { name: "조리원 일반실", quip: "2주간의 마지막 통잠", value: postpartum("전국 일반실 평균") },
    { name: "서울 조리원 특실", quip: "마사지까지 풀코스", value: postpartum("서울 특실 평균") }] },
  { id: "gear", label: "출산용품", category: 1, from: 0, to: 1, mode: "once", ageLabel: "태어난 날", question: "유모차와 카시트, 뭘로 살까요?", basis: "출산용품 10종 등급별 가격 합계", options: [
    { name: "꼭 필요한 것만 가성비로", quip: "카시트는 인증 제품으로", value: gearSet("frugal"), estimated: true },
    { name: "맘카페 국민템", quip: "후기 300개 읽고 결정", value: gearSet("mid"), estimated: true },
    { name: "유모차계의 세단", quip: "아빠 차보다 승차감 좋음", value: gearSet("premium"), estimated: true }] },
  { id: "formula", label: "분유", category: 1, from: 0, to: 12, mode: "spread", ageLabel: "생후 한 달", question: "분유는 어떤 걸로 먹일까요?", basis: "100g 가격 × 월령별 사용량, 첫 1년", options: [
    { name: "가성비 분유", quip: "잘 먹으면 그게 최고", value: formulaYear[0], estimated: true },
    { name: "무난한 중간 분유", quip: "조리원에서 먹던 그것", value: formulaYear[1], estimated: true },
    { name: "프리미엄 분유", quip: "한 스푼도 흘리면 안 돼", value: formulaYear[2], estimated: true }] },
  { id: "diaper", label: "기저귀", category: 1, from: 0, to: 24, mode: "spread", ageLabel: "생후 두 달", question: "하루 10장, 기저귀는요?", basis: "장당 가격 × 월령별 장수, 2년", options: [
    { name: "대용량 가성비", quip: "쿠폰 뜨면 쟁여 두기", value: diaperTwoYears[0], estimated: true },
    { name: "많이 쓰는 중간 제품", quip: "밤새 안 새면 합격", value: diaperTwoYears[1], estimated: true },
    { name: "구름 같은 프리미엄", quip: "내 옷보다 부드럽다", value: diaperTwoYears[2], estimated: true }] },
  { id: "care", label: "맡기기", category: 2, from: 0, to: 36, mode: "monthly", homeCareOption: 2, ageLabel: "첫돌 전", question: "일하는 동안 누가 봐 줄까요?", basis: "어린이집은 보육료 지원 뒤 추가 비용, 시터는 주 20시간", options: [
    { name: "어린이집", quip: "대기 번호 47번에서 당첨", value: 9, estimated: true },
    { name: "어린이집과 하원 도우미", quip: "6시 퇴근은 전설 속 이야기", value: 30, estimated: true },
    { name: "반일 시터", quip: "이모님이 우리 집 실세", value: sitterMonthly, estimated: true }] },
  { id: "party", label: "돌잔치", category: 1, from: 11, to: 12, mode: "once", outsideSurvey: true, ageLabel: "첫 생일", question: "돌잔치는 어떻게 할까요?", basis: "식대·장소·촬영·돌상 합계, 축의금 제외", options: [
    { name: "가족끼리 식사", quip: "돌잡이는 거실에서", value: party("familyMeal", null), estimated: true },
    { name: "연회장 돌잔치", quip: "사회자가 아빠 춤을 시킴", value: party("banquet", "standard"), estimated: true },
    { name: "호텔 돌잔치", quip: "주인공은 내내 잠", value: party("hotelPremium", "premium"), estimated: true }] },
  { id: "kindergarten", label: "유치원", category: 2, from: 36, to: 72, mode: "monthly", ageLabel: "만 3세", question: "유치원을 골라 주세요", basis: "지원금을 뺀 월 부담액과 추가 비용", options: [
    { name: "국공립 유치원", quip: "추첨에 올해 운을 다 씀", value: kindergarten("public_kinder"), estimated: true },
    { name: "사립 유치원", quip: "가방이 아이보다 큼", value: kindergarten("private_kinder"), estimated: true },
    { name: "영어유치원", quip: "“맘, 아임 헝그리”", value: kindergarten("english_standard"), estimated: true }] },
  { id: "elementary", label: "초등 학원", category: 3, from: 72, to: 144, mode: "monthly", ageLabel: "초등학교 입학", question: "초등 6년, 학원은요?", basis: "중은 2025년 초등 전체 학생 평균 사교육비", options: [
    { name: "방과후와 집공부", quip: "선생님은 엄마 아빠", value: 10, estimated: true },
    { name: "남들만큼", quip: "영어, 수학, 그리고 태권도", value: school("초등학교") },
    { name: "학원 네 곳", quip: "월화수목금금금", value: 100, estimated: true }] },
  { id: "trip", label: "가족여행", category: 1, from: 78, to: 144, mode: "yearly", outsideSurvey: true, ageLabel: "초등학교 여름방학", question: "해마다 가는 가족여행은?", basis: "초등 6년 동안 한 해 한 번, 가족 전체 비용", options: [
    { name: "캠핑", quip: "모기와 함께하는 추억", value: 30, estimated: true },
    { name: "제주도", quip: "감귤 모자는 필수", value: 150, estimated: true },
    { name: "해외여행", quip: "아이는 호텔 수영장이 제일 좋음", value: 500, estimated: true }] },
  { id: "middle", label: "중학교 학원", category: 3, from: 144, to: 180, mode: "monthly", ageLabel: "중학교 입학", question: "중학생이 됐어요. 학원비는?", basis: "중은 2025년 중학교 전체 학생 평균 사교육비", options: [
    { name: "인강과 도서관", quip: "의지만 있다면 최강", value: 10, estimated: true },
    { name: "남들만큼", quip: "수학은 이제 나도 모름", value: school("중학교") },
    { name: "전 과목 학원", quip: "차에서 저녁 먹기", value: 120, estimated: true }] },
  { id: "high", label: "고등학교 학원", category: 3, from: 180, to: 216, mode: "monthly", ageLabel: "고등학교 입학", question: "입시가 시작됐어요", basis: "중은 2025년 고등학교 전체 학생 평균 사교육비", options: [
    { name: "독서실과 인강", quip: "조용히 문 닫아 주기", value: 15, estimated: true },
    { name: "남들만큼", quip: "모의고사 날엔 온 집이 조용", value: school("고등학교") },
    { name: "과외와 단과 총출동", quip: "일타 강사 수강 신청 성공", value: 150, estimated: true }] },
  { id: "college", label: "대학", category: 4, from: 216, to: 240, mode: "monthly", ageLabel: "스무 살 봄", question: "드디어 스무 살, 어디로 갈까요?", basis: "2026년 평균 등록금, 자취는 월세와 관리비 포함", options: [
    { name: "국공립대, 집에서 통학", quip: "효도는 이미 끝났다", value: man(TUITION_NATIONAL_2026) / 12 },
    { name: "평균 등록금, 집에서 통학", quip: "지하철에서 청춘 보내기", value: man(TUITION_AVERAGE_2026) / 12 },
    { name: "사립대와 자취", quip: "집 나가니 나도 자유", value: man(TUITION_PRIVATE_2026) / 12 + man(studio.monthlyHousingDefault) },
    { name: "바로 취업", quip: "첫 월급으로 내복 선물", value: 0 }] },
];

const EVENT_SLOTS = [
  { after: 6, month: 50, ageLabel: "만 4세", pool: [
    { title: "새벽 응급실 소동", text: "열은 병원 문 앞에서 내렸습니다.", amount: -30 },
    { title: "할머니의 봉투", text: "“아이 맛있는 거 사 줘라.”", amount: 50 },
    { title: "거실 TV에 장난감 명중", text: "범인은 해맑게 웃고 있습니다.", amount: -120 }] },
  { after: 8, month: 126, ageLabel: "만 10세", pool: [
    { title: "치아 교정 시작", text: "웃는 얼굴의 가격입니다.", amount: -400 },
    { title: "세뱃돈 대박", text: "엄마가 맡아 준다고 했습니다.", amount: 40 },
    { title: "새 휴대폰이 변기에", text: "산 지 사흘째입니다.", amount: -60 }] },
  { after: 10, month: 198, ageLabel: "만 16세", pool: [
    { title: "장학금을 받았어요", text: "복사해서 냉장고에 붙였습니다.", amount: 100 },
    { title: "롱패딩과 운동화 시즌", text: "키도 크고 취향도 컸습니다.", amount: -80 },
    { title: "수학여행 가는 날", text: "기념품은 열쇠고리 하나였습니다.", amount: -70 }] },
];

const STYLES = {
  thrifty: { name: "가성비 연금술사", text: "같은 돈으로 두 배를 키워 내는 사람. 최저가 알림은 이미 켜져 있습니다." },
  fullOption: { name: "풀옵션 플렉서", text: "고민될 때는 좋은 쪽. 카드사가 생일을 챙겨 줍니다." },
  balance: { name: "황금 밸런스", text: "너무 아끼지도, 너무 달리지도 않았습니다. 옆집의 기준이 바로 이 집입니다." },
  pushPull: { name: "밀당의 고수", text: "아낄 땐 확실히, 쓸 땐 화끈하게. 어디에 힘줄지 아는 집입니다." },
  academy: { name: "학원가 큰손", text: "학원 셔틀 시간표를 외우고 있습니다." },
  vip: { name: "첫돌까지 VIP", text: "인생 첫 3년을 최고급으로 모셨습니다. 본인은 기억 못 합니다." },
  memories: { name: "추억 부자", text: "통장 대신 사진첩이 두꺼워졌습니다." },
  planner: { name: "알뜰 설계자", text: "줄일 수 있는 곳은 조용히 줄였습니다." },
  cheerleader: { name: "아낌없는 응원단", text: "한 번쯤은 좋은 걸로, 그게 여러 번이었습니다." },
};

export const GAME_CONFIG = {
  categories: CATEGORIES,
  stages: STAGES,
  questions: QUESTIONS,
  eventSlots: EVENT_SLOTS,
  styles: STYLES,
  // 2027년 7월 이후 태어난 첫째, 일반지역 기준 정부 개편안
  support: {
    welcomeGrant: policyAmount("welcome-grant", "first", "general"),
    monthlyAllowance: policyAmount("basic-child-benefit", null, "general"),
    allowanceMonths: 13 * 12,
    homeCareAddon: policyAmount("homecare-extra", null, null),
    homeCareMonths: 24,
  },
  budgets: [60, 90, 130],
  savings: [1000, 3000, 5000],
  defaults: { budget: 90, savings: 3000 },
};

export const RC_META = {
  slug: "raise-child-to-20",
  title: "아이 키우는 비용 2026 | 스무 살까지 육아비 시뮬레이션",
  h1: "아이 스무 살까지 키우기",
  lead: "분유부터 대학까지 하·중·상으로 12번 고르면 20년 치 육아비가 나옵니다. 3분이면 끝나요.",
  description: "분유·기저귀·학원비를 하·중·상으로 고르면 스무 살까지 드는 육아비를 바로 계산. 나이별 지출 그래프와 내 육아 스타일, 한 단계 낮췄을 때 아끼는 금액까지 포함.",
  ogImage: "/og/play/raise-child-to-20.png",
  updatedAt: "2026-12-20",
};

export const RC_SOURCES = [
  { label: "2021년 가족과 출산 조사의 자녀 1명당 월평균 양육비 (이코노미스트 보도)", href: "https://economist.co.kr/2022/07/30/policy/checkReport/20220730170003764.html" },
  { label: "2025년 초중고 사교육비조사, 학교급별 전체 학생 평균 (지표누리)", href: "https://www.index.go.kr/unify/idx-info.do?idxCd=2697" },
  { label: "2027년 양육지원급여 개편 발표 (보건복지부)", href: "https://m.korea.kr/briefing/pressReleaseView.do?gubun=pressRelease&newsId=156775938&pageIndex=1&repCode=" },
];

export const RC_RELATED = [
  { href: "/tools/birth-support-money/", label: "2027 출산지원금 계산기" },
  { href: "/tools/parental-leave-pay/", label: "육아휴직 급여 계산기" },
  { href: "/tools/formula-cost/", label: "분유값 계산기" },
  { href: "/tools/diaper-cost/", label: "기저귀값 계산기" },
  { href: "/tools/child-tutoring-cost-calculator/", label: "아이 사교육비 계산기" },
  { href: "/reports/university-tuition-ranking-2026/", label: "2026 대학 등록금 순위" },
  { href: "/play/money-personality/", label: "돈 성격 테스트" },
];
