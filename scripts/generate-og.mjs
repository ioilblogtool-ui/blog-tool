import fs from 'fs';
import path from 'path';

// tools.ts에서 slug, title, description, eyebrow, previewStats만 추출한 인라인 데이터
const tools = [
  { slug: "salary", title: "연봉 인상 계산기", description: "현재 연봉과 인상 시나리오별 월 실수령 변화를 비교하는 계산 페이지", eyebrow: "연봉·이직", previewStats: [{ label: "월 실수령", value: "341만" }, { label: "+5% 후", value: "358만" }] },
  { slug: "retirement", title: "퇴직금 계산기", description: "평균임금 기준 퇴직금과 세후 추정액을 계산하는 페이지", eyebrow: "연봉·이직", previewStats: [{ label: "퇴직금 세전", value: "4,166만" }, { label: "세후 추정", value: "약 3,950만" }] },
  { slug: "negotiation", title: "이직 계산기", description: "현재 연봉과 목표 연봉의 세전 실수령 차이를 비교하는 페이지", eyebrow: "연봉·이직", previewStats: [{ label: "월 실수령 차이", value: "+52만" }, { label: "인상률", value: "20%" }] },
  { slug: "parental-leave", title: "육아휴직 계산기", description: "육아휴직 급여와 복직 후 수입을 비교해 버퍼를 계산하는 페이지", eyebrow: "육아휴직·출산", previewStats: [{ label: "가구 수령액", value: "월 200만+" }, { label: "버퍼 기간", value: "12개월" }] },
  { slug: "household-income", title: "가구 소득 계산기", description: "가구 연 총소득, 월 체감, 실수령 추정, 평균·기준 중위소득 대비 위치를 계산하는 페이지", eyebrow: "연봉·이직", previewStats: [{ label: "중위소득 대비", value: "103%" }, { label: "평균 가구소득", value: "7,587만" }] },
  { slug: "bonus-simulator", title: "대기업 성과급 시뮬레이터", description: "삼성전자, SK하이닉스, 현대자동차의 직급별 성과급과 2026~2028 총보상 시나리오를 비교하는 페이지", eyebrow: "성과급 비교", previewStats: [{ label: "삼성 총보상", value: "1.1억" }, { label: "하이닉스", value: "1.8억" }] },
  { slug: "samsung-bonus", title: "삼성전자 성과급 계산기", description: "개인·부부 모드로 삼성전자 OPI, TAI, 복지 포함 총보상과 월 체감액을 계산하는 페이지", eyebrow: "성과급 비교", previewStats: [{ label: "OPI+TAI", value: "3,600만" }, { label: "월 체감", value: "+300만" }] },
  { slug: "sk-hynix-bonus", title: "SK하이닉스 성과급 계산기", description: "개인·부부 모드로 SK하이닉스의 PS, PI, 복지 포함 총보상과 월 체감액을 계산하는 페이지", eyebrow: "성과급 비교", previewStats: [{ label: "PS+PI", value: "6,000만" }, { label: "월 체감", value: "+500만" }] },
  { slug: "hyundai-bonus", title: "현대자동차 성과급 계산기", description: "개인·부부 모드로 현대자동차 성과급 패키지와 자사주 포함 총보상, 월 체감액을 계산하는 페이지", eyebrow: "성과급 비교", previewStats: [{ label: "성과급 총액", value: "2,800만" }, { label: "월 체감", value: "+233만" }] },
  { slug: "birth-support-total", title: "출산~2세 총지원금 계산기", description: "첫만남이용권, 부모급여, 아동수당을 합쳐 아이 두 돌 전까지 받을 수 있는 총액을 계산하는 페이지", eyebrow: "육아휴직·출산", previewStats: [{ label: "2세까지 총액", value: "약 2,100만" }, { label: "월 평균", value: "87만" }] },
  { slug: "single-parental-leave-total", title: "한 명만 육아휴직 총수령액 계산기", description: "육아휴직 급여, 부모급여, 아동수당, 첫만남이용권을 합쳐 아이 두 돌까지 가구 총수령액을 계산하는 페이지", eyebrow: "육아휴직·출산", previewStats: [{ label: "가구 총수령", value: "약 3,800만" }, { label: "월 평균", value: "158만" }] },
  { slug: "parental-leave-pay", title: "육아휴직 급여 계산기", description: "월 통상임금 기준으로 일반 육아휴직 사용 시 월별 급여와 총액을 계산하는 페이지", eyebrow: "육아휴직·출산", previewStats: [{ label: "첫 3개월", value: "월 250만" }, { label: "4개월~", value: "월 150만" }] },
  { slug: "six-plus-six", title: "6+6 부모육아휴직제 계산기", description: "부모 모두 육아휴직을 쓸 때 특례 적용 여부와 일반 육아휴직 대비 차액을 비교하는 페이지", eyebrow: "육아휴직·출산", previewStats: [{ label: "특례 총액", value: "약 900만" }, { label: "일반 대비", value: "+300만" }] },
];

const FONT = "Pretendard, 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif";
const outDir = './public/og/tools';
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });


tools.forEach(tool => {
  const cat = tool.eyebrow ?? '기타';
  // 한 줄에 들어가는 길이로 자른다
  const desc = tool.description ?? '';
  const summary = desc.length > 46 ? `${desc.slice(0, 45).trim()}…` : desc;
  const stats = (tool.previewStats ?? []).slice(0, 3);

  const statElements = stats.map((stat, i) => {
    const x = 72 + i * 340;
    return `
      <rect x="${x}" y="386" width="316" height="116" rx="12" fill="#FFFFFF" stroke="#D5DDDA" stroke-width="2"/>
      <text x="${x + 24}" y="428" font-family="${FONT}" font-size="22" font-weight="500" fill="#55635E">${stat.label}</text>
      <text x="${x + 24}" y="478" font-family="${FONT}" font-size="38" font-weight="700" fill="#0F6E56">${stat.value}</text>
    `;
  }).join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
  <rect width="1200" height="630" fill="#F5F8F6"/>

  <svg x="72" y="64" width="48" height="48" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="#0F6E56"/><path fill="#7FB5A5" d="M7 7h8v8H7z"/><path fill="#fff" d="M7 15h8v10H7zM17 7h8v18h-8z"/></svg>
  <text x="136" y="99" font-family="${FONT}" font-size="30" font-weight="700" fill="#14201C" letter-spacing="-0.8">비교계산소</text>

  <text x="72" y="206" font-family="${FONT}" font-size="26" font-weight="600" fill="#0F6E56">${cat}</text>
  <text x="70" y="282" font-family="${FONT}" font-size="64" font-weight="700" fill="#14201C" letter-spacing="-2">${tool.title}</text>
  <text x="72" y="336" font-family="${FONT}" font-size="24" font-weight="500" fill="#55635E">${summary}</text>

  ${statElements}

  <text x="72" y="576" font-family="${FONT}" font-size="22" font-weight="600" fill="#55635E">숫자로 더 잘 판단하세요</text>
  <text x="1128" y="576" font-family="${FONT}" font-size="22" font-weight="600" fill="#0F6E56" text-anchor="end">bigyocalc.com</text>
</svg>`;

  fs.writeFileSync(path.join(outDir, `${tool.slug}.svg`), svg, 'utf8');
  console.log(`생성: ${tool.slug}.svg`);
});

console.log('OG 이미지 생성 완료');
