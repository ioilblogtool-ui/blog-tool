// 사이트 내 검색 로직. 검색창과 /tools/ 목록이 함께 쓴다.
// 규칙 설명: docs/design/202612/site-search-design.md

export type SearchDocType = "tool" | "report" | "compare" | "play";

export type SearchDoc = {
  type: SearchDocType;
  title: string;
  description: string;
  category: string;
  keywords: string;
  href: string;
  /** 시의성이 지난 페이지. 검색되지만 순위를 낮춘다. */
  stale?: boolean;
};

export type SearchResult<T extends SearchDoc = SearchDoc> = {
  items: T[];
  /** 정확히 맞는 결과가 없어 비슷한 결과를 대신 보여주는 경우 */
  fuzzy: boolean;
};

/** 같은 뜻으로 취급할 표현. 한 줄이 한 묶음이며, 띄어쓰기 없이 소문자로 적는다. */
const SYNONYM_GROUPS: string[][] = [
  ["육휴", "육아휴직"],
  ["건보료", "건보", "건강보험료", "건강보험"],
  ["현차", "현대차", "현대자동차"],
  ["삼전", "삼성전자"],
  ["하닉", "닉스", "하이닉스", "sk하이닉스"],
  ["성과금", "성과급", "보너스"],
  ["야구", "kbo"],
  ["코인", "비트코인", "가상자산", "암호화폐"],
  ["주담대", "주택담보대출"],
  ["종부세", "종합부동산세"],
  ["양도세", "양도소득세"],
  ["월급", "급여", "실수령"],
  ["결혼", "웨딩", "예식"],
  ["실비", "실손"],
  ["실업급여", "구직급여"],
  ["전기세", "전기요금"],
  ["파이어", "조기은퇴"],
  ["최저시급", "최저임금"],
];

const SEPARATORS = /[\s·・,./|()[\]{}~_\-–—:;!?'"“”‘’&]+/g;

const compact = (value: string) => value.normalize("NFC").toLowerCase().replace(SEPARATORS, "");

function tokenize(query: string): string[] {
  return query
    .normalize("NFC")
    .toLowerCase()
    .split(SEPARATORS)
    // 한글을 입력하는 도중에 남는 낱자(예: "퇴직ㄱ")는 무시한다.
    .map((token) => token.replace(/[ㄱ-ㅎㅏ-ㅣ]+/g, ""))
    .filter(Boolean);
}

type Prepared = {
  title: string;
  mainTitle: string;
  category: string;
  keywords: string;
  description: string;
  words: Set<string>;
};

const prepared = new WeakMap<SearchDoc, Prepared>();

function prepare(doc: SearchDoc): Prepared {
  const cached = prepared.get(doc);
  if (cached) return cached;
  const all = `${doc.title} ${doc.category} ${doc.keywords} ${doc.description} ${doc.href}`;
  const value: Prepared = {
    title: compact(doc.title),
    mainTitle: compact(doc.title.split("|")[0].replace(/20\d{2}년?/g, "")),
    category: compact(doc.category),
    keywords: compact(doc.keywords),
    description: compact(doc.description),
    words: new Set(all.toLowerCase().match(/[a-z0-9]+/g) ?? []),
  };
  prepared.set(doc, value);
  return value;
}

function variantsOf(token: string): string[] {
  const variants = new Set<string>();
  for (const group of SYNONYM_GROUPS) {
    if (group.includes(token)) group.forEach((word) => variants.add(word));
  }
  variants.delete(token);
  return [...variants];
}

function scoreTerm(p: Prepared, term: string): number {
  // "ps", "it" 같은 짧은 영문은 다른 단어 속에서 우연히 걸리므로 단어 단위로만 맞춘다.
  if (/^[a-z0-9]{1,2}$/.test(term) && !p.words.has(term)) return 0;
  if (p.title.startsWith(term)) return 60;
  if (p.title.includes(term)) return 45;
  if (p.category.includes(term) || p.keywords.includes(term)) return 22;
  if (p.description.includes(term)) return 10;
  if (p.words.has(term)) return 8;
  return 0;
}

function scoreToken(p: Prepared, token: string): number {
  let best = scoreTerm(p, token);
  for (const variant of variantsOf(token)) best = Math.max(best, scoreTerm(p, variant) * 0.85);
  return best;
}

/** 붙여 쓴 단어("삼성성과급")를 둘로 나눠 본다. */
function scoreSplitToken(p: Prepared, token: string): number {
  const whole = scoreToken(p, token);
  if (whole > 0 || token.length < 4) return whole;
  let best = 0;
  for (let i = 2; i <= token.length - 2; i += 1) {
    const left = scoreToken(p, token.slice(0, i));
    if (left === 0) continue;
    const right = scoreToken(p, token.slice(i));
    if (right > 0) best = Math.max(best, (left + right) / 2);
  }
  return best;
}

function rank<T extends SearchDoc>(
  docs: readonly T[],
  tokens: string[],
  scorer: (p: Prepared, token: string) => number,
  requireAll: boolean,
): T[] {
  const whole = tokens.join("");
  // 한 단어를 같은 뜻의 표현으로 바꾼 검색어도 제목 일치로 본다 ("현차 성과급" = "현대자동차 성과급")
  const wholes = [whole, ...tokens.flatMap((token, i) =>
    variantsOf(token).map((variant) => tokens.map((word, j) => (j === i ? variant : word)).join("")))];
  const scored: { doc: T; score: number; index: number }[] = [];

  docs.forEach((doc, index) => {
    const p = prepare(doc);
    const scores = tokens.map((token) => scorer(p, token));
    const matched = scores.filter((score) => score > 0).length;
    if (matched === 0 || (requireAll && matched < tokens.length)) return;

    let score = scores.reduce((sum, value) => sum + value, 0) / tokens.length;
    if (wholes.some((text) => p.mainTitle === text || p.mainTitle === `${text}계산기`)) score += 80;
    else if (p.title.includes(whole)) score += 25;
    // 같은 조건이면 제목이 검색어에 가까운(짧은) 쪽을 위로
    if (scores.some((value) => value >= 35)) {
      score += 20 * Math.min(1, whole.length / Math.max(1, p.mainTitle.length));
    }
    if (doc.type === "tool") score += 6;
    if (doc.stale) score -= 30;
    scored.push({ doc, score, index });
  });

  return scored
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((entry) => entry.doc);
}

/** 검색어에 맞는 문서를 관련도 순으로 돌려준다. 빈 검색어는 빈 결과. */
export function searchDocs<T extends SearchDoc>(docs: readonly T[], query: string): SearchResult<T> {
  const tokens = tokenize(query);
  if (tokens.length === 0) return { items: [], fuzzy: false };

  const exact = rank(docs, tokens, scoreToken, true);
  if (exact.length > 0) return { items: exact, fuzzy: false };

  const split = rank(docs, tokens, scoreSplitToken, true);
  if (split.length > 0) return { items: split, fuzzy: false };

  // 입력 중이거나 끝 글자를 잘못 쓴 경우
  const last = tokens[tokens.length - 1];
  if (last.length >= 3) {
    const trimmed = rank(docs, [...tokens.slice(0, -1), last.slice(0, -1)], scoreSplitToken, true);
    if (trimmed.length > 0) return { items: trimmed, fuzzy: true };
  }

  if (tokens.length > 1) {
    const partial = rank(docs, tokens, scoreToken, false);
    if (partial.length > 0) return { items: partial, fuzzy: true };
  }

  return { items: [], fuzzy: false };
}

/** 검색어로 실제 검색할 수 있는 글자가 있는지 (낱자·기호만 입력한 상태 구분용) */
export const hasSearchableText = (query: string) => tokenize(query).length > 0;
