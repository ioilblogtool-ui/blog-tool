/**
 * check-category-mapping.mjs
 *
 * 새 계산기·리포트 추가 시 카테고리 매핑 누락을 자동 감지하고 수정합니다.
 * src/data 의 실제 목록과 아래 네 객체의 키를 비교합니다.
 *   - src/pages/index.astro          topicBySlug, reportMetaBySlug
 *   - src/pages/tools/index.astro    topicBySlug
 *   - src/pages/reports/index.astro  reportMetaBySlug
 *
 * 사용법:
 *   npm run check:mapping           # 검사만
 *   npm run check:mapping -- --fix  # 누락 항목 자동 추가
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import ts from 'typescript';

const FIX_MODE = process.argv.includes('--fix');

const HOME  = 'src/pages/index.astro';
const TOOLS = 'src/pages/tools/index.astro';
const HUB   = 'src/pages/reports/index.astro';

// ── 실제 등록 데이터 로드 ─────────────────────────────────────
// src/data 끼리는 확장자 없이 import 하므로 Node 가 못 찾으면 .ts 를 붙여 다시 찾는다.
registerHooks({
  resolve(specifier, context, nextResolve) {
    try {
      return nextResolve(specifier, context);
    } catch (error) {
      if (error.code !== 'ERR_MODULE_NOT_FOUND' || !specifier.startsWith('.')) throw error;
      return nextResolve(`${specifier}.ts`, context);
    }
  },
});

const { tools }   = await import('../src/data/tools.ts');
const { reports } = await import('../src/data/reports.ts');

const toEntry = ({ slug, title, category = '', description = '', badges = [] }) =>
  ({ slug, title, category, desc: description, badges });
const toolEntries   = tools.map(toEntry);
const reportEntries = reports.map(toEntry);

// ── 매핑 객체 읽기 ────────────────────────────────────────────
// .astro 앞부분(---)에서 이름이 같은 객체 하나만 찾아 그 안의 키만 모은다.
function findMap(src, file, name) {
  const frontmatter = src.match(/^---\r?\n[\s\S]*?\r?\n---/);
  if (!frontmatter) throw new Error(`${file}: 앞부분(---)을 찾지 못했습니다.`);
  // 위치를 원본과 맞추려고 여는 --- 는 같은 길이의 공백으로 바꾼다.
  const code = `   ${frontmatter[0].slice(3, -3)}`;
  const ast = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  for (const statement of ast.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    for (const { name: id, initializer } of statement.declarationList.declarations) {
      if (id.getText(ast) !== name || !initializer || !ts.isObjectLiteralExpression(initializer)) continue;
      const values = new Map();
      for (const prop of initializer.properties) {
        if (!ts.isPropertyAssignment(prop) || ts.isComputedPropertyName(prop.name)) {
          throw new Error(`${file} ${name}: "슬러그": 값 형식이 아닌 항목이 있습니다 — ${prop.getText(ast)}`);
        }
        values.set(prop.name.text, ts.isStringLiteral(prop.initializer) ? prop.initializer.text : null);
      }
      return { values, initializer };
    }
  }
  throw new Error(`${file}: ${name} 객체를 찾지 못했습니다.`);
}

const readMap = (file, name) => findMap(readFileSync(file, 'utf8'), file, name).values;

const homeTopics     = readMap(HOME, 'topicBySlug');
const toolsTopics    = readMap(TOOLS, 'topicBySlug');
const homeReportMeta = readMap(HOME, 'reportMetaBySlug');
const hubReportMeta  = readMap(HUB, 'reportMetaBySlug');

// ── 카테고리 추론 ─────────────────────────────────────────────

// tools → topicBySlug Korean 카테고리
const TOOL_CATEGORY_MAP = {
  '스포츠':      '스포츠',
  'sports':      '스포츠',
  '생활·유틸리티': '생활·유틸리티',
  'utility':     '생활·유틸리티',
  '투자·재테크':  '투자·재테크',
  'invest':      '투자·재테크',
  '부동산·세금':  '부동산·내집마련',
  'estate':      '부동산·내집마련',
  'support':     '복지·지원금',
  'salary':      '연봉·이직',
  'parenting':   '육아·양육',
};

const TOOL_KEYWORD_MAP = [
  [/성과급|OPI|PS|보너스|인센티브|상여/,               '성과급 비교'],
  [/연봉|급여|임금|월급|연차별|초봉|실수령|이직/,        '연봉·이직'],
  [/육아휴직|출산휴가|출산급여|배우자휴직|6\+6/,         '육아휴직·출산'],
  [/육아|분유|기저귀|아기|돌봄|어린이집|유치원|신생아/,   '육아·양육'],
  [/아파트|전세|월세|집값|부동산|청약|담보|대출|내집/,    '부동산·내집마련'],
  [/ETF|주식|배당|연금|IRP|ISA|적금|투자|재테크|FIRE/,   '투자·재테크'],
  [/세금|증여|양도|종합소득|연말정산|취득세|재산세/,       '세금·연말정산'],
  [/암호화폐|비트코인|이더리움|코인|가상자산/,             '암호화폐'],
  [/여행|항공|환전|호텔|해외|국내여행/,                  '여행·생활'],
  [/자동차|차량|전기차|EV|주유|보험료/,                  '자동차'],
  [/AI|인공지능|ChatGPT|부업|프리랜서/,                  'AI·생산성'],
  [/보험|의료비|실비|건강검진|치과|한방/,                 '보험·의료비'],
  [/결혼|웨딩|혼수|예식/,                               '결혼·웨딩'],
  [/골프|KBO|월드컵|스포츠|선수|감독/,                   '스포츠'],
  [/대출|금융|금리|이자|상환/,                           '대출·금융'],
  [/복지|지원금|수당|혜택|기초생활/,                     '복지·지원금'],
  [/임신|산후|조리원|산부인과/,                          '육아휴직·출산'],
];

// 홈과 /tools/ 는 카테고리 이름이 다르다. 여기 없는 이름은 두 곳이 같다.
const HOME_TO_TOOLS = {
  '육아휴직·출산':   '출산·육아 제도',
  '육아·양육':       '육아 비용',
  '부동산·내집마련': '부동산·집 마련',
  '투자·재테크':     '투자·은퇴',
  '여행·생활':       '여행·생활비',
  '생활·유틸리티':   '여행·생활비',
  '스포츠':          '스포츠·레저',
};
const TOOLS_TO_HOME = {
  '출산·육아 제도': '육아휴직·출산',
  '육아 비용':      '육아·양육',
  '부동산·집 마련': '부동산·내집마련',
  '투자·은퇴':      '투자·재테크',
  '여행·생활비':    '여행·생활',
  '스포츠·레저':    '스포츠',
  '반려동물':       '생활·유틸리티',
};
const HOME_CATEGORIES = new Set(homeTopics.values());

function inferHomeTopic(entry) {
  // 다른 쪽 목록에 이미 있으면 그 분류를 따른다.
  const mapped = toolsTopics.get(entry.slug);
  if (mapped) return TOOLS_TO_HOME[mapped] ?? mapped;
  if (TOOL_CATEGORY_MAP[entry.category]) return TOOL_CATEGORY_MAP[entry.category];
  if (TOOLS_TO_HOME[entry.category]) return TOOLS_TO_HOME[entry.category];
  if (HOME_CATEGORIES.has(entry.category)) return entry.category;
  const text = [entry.title, ...entry.badges].join(' ');
  for (const [re, cat] of TOOL_KEYWORD_MAP) {
    if (re.test(text)) return cat;
  }
  return '생활·유틸리티';
}

function inferToolsTopic(entry) {
  // "반려동물"처럼 /tools/ 에만 있는 이름이면 그대로 쓴다.
  if (TOOLS_TO_HOME[entry.category]) return entry.category;
  const home = homeTopics.get(entry.slug) ?? inferHomeTopic(entry);
  return HOME_TO_TOOLS[home] ?? home;
}

// reports → HomeReportCategory (English)
const REPORT_KEYWORD_MAP = [
  [/연봉|급여|초봉|연차|이직|임금|공무원|경찰|소방|교사|의사|간호|약사|군인/,  'salary'],
  [/성과급|OPI|PS|보너스|인센티브/,                                          'bonus'],
  [/아파트|전세|월세|집값|부동산|청약|담보대출|실거래가|재건축|분당|동탄|강남|서울.*집|용인|수원|하남|성동|마포|강서|강동|광교|수지|용산|영통/,  'estate'],
  [/ETF|주식|배당|연금|IRP|ISA|투자|재테크|FIRE|코스피|나스닥|SPY|반도체.*주|빅테크.*주|IPO|상장|수익률|자산.*성장|부자/,  'asset'],
  [/결혼|육아|아기|출산|육아비|산후|어린이집|유치원|분유|기저귀|여행|생활비|혼수|돌봄|양육|식비|의식주/,  'life'],
  [/영화|드라마|엔터|음악|스포츠|KBO|월드컵|감독|선수|손흥민|이강인|메시|호날두|K리그/,  'culture'],
  [/복지|지원금|수당|혜택|기초생활|청년.*지원|출산.*지원|경기도.*돌봄|가족돌봄/,  'support'],
  [/보험|실비|건강검진|의료비|치과|한방/,                                     'insurance'],
  [/세금|증여|양도|취득세|재산세|연말정산|증여세|종합소득/,                    'tax'],
  [/대통령|국회의원|선거|정치|재산|후보|도지사|시장|교육감/,                   'politics'],
  [/비트코인|이더리움|암호화폐|코인|블록체인|사토시|비탈릭/,                    'crypto'],
  [/골프|KBO|월드컵|스포츠|리그|선수.*연봉|감독.*연봉/,                        'sports'],
];

function inferReportCategory(entry) {
  const text = [entry.title, entry.desc, ...entry.badges].join(' ');
  for (const [re, cat] of REPORT_KEYWORD_MAP) {
    if (re.test(text)) return cat;
  }
  return 'life';
}

// reports/index.astro용 eyebrow 생성 (타이틀 앞 키워드 or 첫 뱃지)
function makeEyebrow(entry) {
  if (entry.badges.length > 0) return entry.badges[0];
  const pipe = entry.title.indexOf('|');
  const base = pipe > -1 ? entry.title.slice(0, pipe).trim() : entry.title;
  return base.replace(/\d{4}$/, '').trim().slice(0, 16);
}

// reports/index.astro용 tags 생성 (첫 3개 뱃지)
function makeTags(entry, mod) {
  return entry.badges.slice(0, 3).map(label => ({ label, mod }));
}

// HomeReportCategory → mod 색상 (태그 스타일용)
const CAT_TO_MOD = {
  salary: 'salary', bonus: 'bonus', estate: 'asset',
  asset: 'asset', life: 'life', culture: 'culture',
  support: 'support', insurance: 'insurance', tax: 'tax',
  politics: 'politics', crypto: 'crypto', sports: 'sports',
};

// ── 누락 계산 ─────────────────────────────────────────────────
const q = JSON.stringify;

const targets = [
  {
    file: HOME, name: 'topicBySlug', entries: toolEntries, keys: homeTopics,
    line: e => `  ${q(e.slug)}: ${q(inferHomeTopic(e))},`,
  },
  {
    file: TOOLS, name: 'topicBySlug', entries: toolEntries, keys: toolsTopics,
    line: e => `  ${q(e.slug)}: ${q(inferToolsTopic(e))},`,
  },
  {
    file: HOME, name: 'reportMetaBySlug', entries: reportEntries, keys: homeReportMeta,
    line: e => `  ${q(e.slug)}: { category: ${q(inferReportCategory(e))}, isNew: true },`,
  },
  {
    file: HUB, name: 'reportMetaBySlug', entries: reportEntries, keys: hubReportMeta,
    line: e => {
      const cat  = inferReportCategory(e);
      const tags = makeTags(e, CAT_TO_MOD[cat] ?? 'asset')
        .map(t => `{ label: ${q(t.label)}, mod: ${q(t.mod)} }`).join(', ');
      return `  ${q(e.slug)}: { eyebrow: ${q(makeEyebrow(e))}, tags: [${tags}], category: ${q(cat)}, isNew: true },`;
    },
  },
].map(t => ({ ...t, missing: t.entries.filter(e => !t.keys.has(e.slug)) }))
  .filter(t => t.missing.length > 0);

if (!targets.length) {
  console.log(`✅ 누락 없음 — tools ${toolEntries.length}개, reports ${reportEntries.length}개 모두 매핑됨`);
  process.exit(0);
}

// ── 보고 ──────────────────────────────────────────────────────
for (const t of targets) {
  console.log(`\n⚠️  ${t.file} ${t.name} 누락 ${t.missing.length}개:`);
  for (const e of t.missing) console.log(`${t.line(e)}  ← ${e.title.slice(0, 30)}`);
}

if (!FIX_MODE) {
  console.log('\n💡 자동 수정하려면: npm run check:mapping -- --fix\n');
  process.exit(1);
}

// ── 자동 수정 ─────────────────────────────────────────────────
// 검사와 같은 객체를 찾아 닫는 중괄호 바로 앞에 넣는다.
console.log('\n🔧 자동 수정 시작...');
for (const t of targets) {
  const src = readFileSync(t.file, 'utf8');
  const eol = src.includes('\r\n') ? '\r\n' : '\n';
  const { properties, end } = findMap(src, t.file, t.name).initializer;
  const comma = properties.length && !properties.hasTrailingComma ? ',' : '';
  const at = properties.end;
  const close = end - 1;
  const kept = src.slice(at, close).trimEnd(); // 마지막 항목 뒤 주석 보존
  const lines = t.missing.map(t.line).join(eol);
  writeFileSync(t.file, `${src.slice(0, at)}${comma}${kept}${eol}${lines}${eol}${src.slice(close)}`);
  console.log(`  ✅ ${t.file} ${t.name} ${t.missing.length}개 추가`);
}

console.log('\n🎉 완료. 추론한 카테고리가 맞는지 확인하고 npm run build 로 검증하세요.\n');
