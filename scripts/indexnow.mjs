// 새로 올리거나 고친 페이지를 IndexNow 로 알린다(네이버·Bing 등). 구글은 받지 않는다.
//   node scripts/indexnow.mjs https://bigyocalc.com/reports/stock-news-chart/   병합 후 실제 사이트에 반영된 뒤 실행. 여러 개 가능
//   앞에 --dry-run 을 붙이면 확인만 하고 보내지 않는다. Git Bash 는 / 로 시작하는 경로를 바꾸므로 전체 주소를 쓴다
// 키는 규격상 공개하는 값이다. public/<키>.txt 가 사이트 주인임을 확인하는 데 쓰인다.
export const HOST = "bigyocalc.com";
export const KEY = "01dcc8b2d2b6a192ca86bf4e5f1d0145";
const SITE = `https://${HOST}`;
const ENDPOINT = "https://api.indexnow.org/indexnow"; // 참여 검색엔진끼리 공유한다

// 우리 사이트의 슬래시로 끝나는 주소만 받는다. 잘못된 값이면 오류
export function toUrls(args) {
  const urls = args.map((arg) => {
    const url = new URL(arg, SITE);
    if (url.origin !== SITE) throw new Error(`우리 사이트 주소가 아님: ${arg}`);
    if (!url.pathname.endsWith("/")) throw new Error(`끝에 슬래시가 필요함: ${arg}`);
    if (url.search || url.hash) throw new Error(`쿼리나 # 없이 적어야 함: ${arg}`);
    return url.href;
  });
  return [...new Set(urls)];
}

export const payload = (urlList) => ({ host: HOST, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList });

const get = (url) => fetch(url, { redirect: "manual", signal: AbortSignal.timeout(15000) });

async function main(args) {
  const dryRun = args.includes("--dry-run");
  const urls = toUrls(args.filter((arg) => arg !== "--dry-run"));
  if (!urls.length) throw new Error("알릴 주소를 적어야 함. 예: node scripts/indexnow.mjs https://bigyocalc.com/reports/stock-news-chart/");

  const keyFile = await get(payload([]).keyLocation);
  if (!keyFile.ok || (await keyFile.text()).trim() !== KEY) throw new Error("키 파일이 아직 실제 사이트에 없음");
  const sitemap = await (await get(`${SITE}/sitemap.xml`)).text();
  for (const url of urls) {
    if (!sitemap.includes(`<loc>${url}</loc>`)) throw new Error(`사이트맵에 없음: ${url}`);
    const page = await get(url);
    if (page.status !== 200) throw new Error(`페이지 응답 ${page.status}: ${url}`);
    if (/<meta name="robots" content="[^"]*noindex/.test(await page.text())) throw new Error(`색인 제외 페이지: ${url}`);
  }
  if (dryRun) return console.log(`확인만 함. 보낼 주소 ${urls.length}개\n${urls.join("\n")}`);

  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload(urls)),
    signal: AbortSignal.timeout(20000),
  });
  if (response.status !== 200 && response.status !== 202) throw new Error(`IndexNow 응답 ${response.status}: ${(await response.text()).slice(0, 300)}`);
  console.log(`IndexNow 접수(${response.status}${response.status === 202 ? ", 키 확인 중" : ""}): ${urls.length}개\n${urls.join("\n")}\n접수일 뿐 검색 반영을 보장하지 않음`);
}

if (process.argv[1]?.replaceAll("\\", "/").endsWith("/indexnow.mjs")) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(`실패: ${error.message}`);
    process.exitCode = 1;
  });
}
