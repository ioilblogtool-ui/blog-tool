// 봉급표·보험료율·실업급여 상한액 등이 확정됐는지 국가법령정보센터에서 확인한다. 값은 바꾸지 않고 알리기만 한다.
//   node scripts/watch-official-values.mjs            지금 상태 보기
//   node scripts/watch-official-values.mjs <폴더>     바뀐 항목마다 <폴더>/<id>.md (첫 줄 제목, 나머지 본문) 를 쓴다
// .github/workflows/watch-official-values.yml 이 매일 실행해 이슈를 만든다.
// GitHub 서버는 대부분 해외에 있어 약 30%가 접속하지 못한다(2026-12-26, 10대 중 3대). 그래서 접속이 안 되면
// 곧바로 멈추고 reached=false 를 남겨 다른 서버에서 다시 시도하게 한다. LAST_ATTEMPT=true 면 실패로 끝낸다.
// 사이트에 새 값을 반영하면 아래 expect 또는 since 도 함께 바꾼다. 그래야 다음 변경을 다시 잡는다.
import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LAW = "https://www.law.go.kr";

// article: 조문에서 expect 문구가 사라지면 바뀐 것. since: 이 날짜 이후 시행본이 나오면 바뀐 것
export const WATCH_ITEMS = [
  {
    id: "public-pay", name: "공무원·교사·경찰·소방·군인 봉급표", kind: "법령", law: "공무원보수규정", since: "20270101",
    pages: ["/tools/public-servant-salary-calculator/", "/reports/public-servant-salary-2026/", "/tools/teacher-salary-calculator/", "/reports/teacher-salary-2026/", "/tools/police-firefighter-salary-calculator/", "/reports/police-salary-2026/", "/reports/firefighter-salary-2026/", "/tools/military-salary-calculator/", "/reports/military-salary-2026/"],
  },
  {
    id: "public-allowance", name: "공무원 수당", kind: "법령", law: "공무원수당등에관한규정", since: "20270101",
    pages: ["/tools/public-servant-salary-calculator/", "/tools/teacher-salary-calculator/", "/tools/police-firefighter-salary-calculator/", "/tools/military-salary-calculator/"],
  },
  {
    id: "unemployment-cap", name: "실업급여 1일 상한액", kind: "법령", law: "고용보험법시행령", article: "제68조", expect: "11만3500원",
    note: "상한액은 이 금액의 60%입니다(11만 3,500원이면 68,100원). 사이트의 2027년 값은 의결된 개정안(최저임금 × 8시간의 1,000분의 1,374)으로 구한 70,568원입니다. 공포된 조문과 같은지 확인하고 \"추정\" 표시를 고치세요.",
    pages: ["/tools/unemployment-benefit-calculator/"],
  },
  {
    id: "employment-insurance-rate", name: "고용보험료율(실업급여)", kind: "법령", law: "고용보험및산업재해보상보험의보험료징수등에관한법률시행령", article: "제12조", expect: "실업급여의 보험료율: 1천분의 18",
    note: "근로자 부담은 절반입니다. 사이트의 2027년 값은 의결된 1.0%(1천분의 20)입니다. 가입 기준(고용보험법 시행령 제3조, 월 보수 80만원)도 함께 확인하세요. 공포된 값과 같으면 시행 예정이라는 문구와 4대보험 계산기의 1.0% 옵션을 정리하세요.",
    pages: ["/tools/four-insurance-calculator/", "/tools/salary/", "/tools/minimum-wage-2027/", "/reports/employee-tax-insurance-rates-2027/"],
  },
  {
    id: "long-term-care-rate", name: "장기요양보험료율", kind: "법령", law: "노인장기요양보험법시행령", article: "제4조", expect: "100만분의 9,448",
    note: "사이트의 2027년 값은 의결된 0.9994%(100만분의 9,994)입니다. 공포된 값과 같은지 확인하세요.",
    pages: ["/tools/health-insurance-premium-calculator/", "/tools/four-insurance-calculator/", "/tools/salary/"],
  },
  {
    id: "health-insurance-rate", name: "건강보험료율", kind: "법령", law: "국민건강보험법시행령", article: "제44조", expect: "1만분의 719",
    pages: ["/tools/health-insurance-premium-calculator/", "/tools/four-insurance-calculator/", "/tools/salary/"],
  },
  {
    id: "basic-pension", name: "기초연금 선정기준액·기준연금액", kind: "행정규칙", law: "기초연금 지급대상자 선정기준액, 기준연금액 및 소득인정액 산정 세부기준에 관한 고시", since: "20270101",
    pages: ["/tools/basic-pension-eligibility-calculator/"],
  },
];

export const lawUrl = (item) => `${LAW}/${encodeURIComponent(item.kind)}/${encodeURIComponent(item.law)}`;

const compact = (text) => text.replace(/\s+/g, "");
export const toText = (html) => html
  .replace(/<(script|style)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]*>/g, " ").replace(/&nbsp;|&#160;/g, " ").replace(/\s+/g, " ");

/** 법령 화면에 숨어 있는 값(일련번호, 시행일) */
export function readVersion(html) {
  const value = (id) => html.match(new RegExp(`id="${id}"[^>]*value="(\\d+)"`))?.[1];
  const seq = value("frm_lsiSeq") ?? value("admRulSeq");
  const effective = value("frm_efYd") ?? value("efYd");
  if (!seq || !/^\d{8}$/.test(effective ?? "")) throw new Error("법령 번호나 시행일을 읽지 못함");
  return { seq, effective };
}

/** 본문에서 조문 하나만 잘라 낸다. 제목이 붙은 "제68조(…)" 를 시작으로 다음 조문 제목 앞까지 */
export function readArticle(html, article) {
  const text = toText(html);
  const start = text.search(new RegExp(`${article}\\(`));
  if (start < 0) throw new Error(`${article}를 찾지 못함`);
  const rest = text.slice(start + article.length);
  const end = rest.search(/ 제\d+조(의\d+)?\([^)]*\) /);
  return article + (end < 0 ? rest : rest.slice(0, end)).trim();
}

export function judge(item, version, article) {
  if (item.since) return version.effective >= item.since;
  return !compact(article).includes(compact(item.expect));
}

const ymd = (value) => `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6)}`;

export function notice(item, version, article) {
  const now = article ? `\n**지금 조문**\n\n> ${article.replace(/ &lt;개정[\s\S]*?&gt;/g, "").slice(0, 400)}\n` : "";
  const setting = item.since ? "`since` 를 다음 확인할 날짜로" : "`expect` 를 새 문구로";
  return `[확정 알림] ${item.name} (시행 ${ymd(version.effective)})
**${item.name}** 근거 규정이 바뀌었습니다. 사이트 값은 자동으로 바꾸지 않았습니다.${item.since ? " 금액과 관계없는 개정일 수도 있으니 원문을 먼저 확인하세요." : ""}

- 근거: [${item.law}${item.article ? ` ${item.article}` : ""}](${lawUrl(item)})
- 시행일: ${ymd(version.effective)}
${item.expect ? `- 사이트가 쓰는 값: ${item.expect}\n` : ""}${item.note ? `- 참고: ${item.note}\n` : ""}${now}
**고칠 페이지**

${item.pages.map((path) => `- [ ] https://bigyocalc.com${path}`).join("\n")}

원문에서 금액을 확인한 뒤 반영하고, \`scripts/watch-official-values.mjs\` 의 \`${item.id}\` 에서 ${setting} 바꾼 다음 이 이슈를 닫으세요.
`;
}

/** 정부 사이트에 닿지 못함. 화면이 바뀌어 값을 읽지 못한 것과 구분한다 */
export class Unreachable extends Error {}

async function get(url) {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(20000), headers: { "user-agent": "Mozilla/5.0 (compatible; bigyocalc-watch)" } });
      if (response.ok) return await response.text();
      if (response.status < 500 && response.status !== 429) throw new RangeError(`응답 ${response.status}`);
      throw new Error(`응답 ${response.status}`);
    } catch (error) {
      if (error instanceof RangeError) throw error;
      if (attempt === 3) throw new Unreachable(error.message);
      await new Promise((resolve) => setTimeout(resolve, attempt * 3000));
    }
  }
}

async function inspect(item) {
  const version = readVersion(await get(lawUrl(item)));
  const article = item.article
    ? readArticle(await get(`${LAW}/LSW/lsInfoR.do?lsiSeq=${version.seq}&efYd=${version.effective}&chrClsCd=010202&ancYnChk=0`), item.article)
    : "";
  return { version, article, changed: judge(item, version, article) };
}

export async function main(outDir, { lastAttempt = false, read = inspect } = {}) {
  if (outDir) mkdirSync(outDir, { recursive: true });
  const result = { reached: true, failed: 0, changed: [] };
  for (const item of WATCH_ITEMS) { // 정부 사이트에 부담을 주지 않게 하나씩 읽는다
    try {
      const { version, article, changed } = await read(item);
      console.log(`${changed ? "바뀜" : "그대로"}  ${item.name} (시행 ${ymd(version.effective)})`);
      if (!changed) continue;
      result.changed.push(item.id);
      if (outDir) writeFileSync(join(outDir, `${item.id}.md`), notice(item, version, article));
    } catch (error) {
      if (error instanceof Unreachable) {
        console.log(`접속 안 됨  ${item.name}: ${error.message}. 나머지는 확인하지 않음`);
        result.reached = false;
        break;
      }
      result.failed++;
      console.error(`확인 실패  ${item.name}: ${error.message}`);
    }
  }
  result.exitCode = result.failed || (!result.reached && lastAttempt) ? 1 : 0;
  return result;
}

if (process.argv[1]?.replaceAll("\\", "/").endsWith("/watch-official-values.mjs")) {
  const { reached, exitCode } = await main(process.argv[2], { lastAttempt: process.env.LAST_ATTEMPT === "true" });
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `reached=${reached}\n`);
  process.exitCode = exitCode;
}
