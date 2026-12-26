/**
 * url-state.js — URL 파라미터 읽기/쓰기 헬퍼
 * 공유용 주소(pageAddress)를 갱신해 계산기 상태를 공유할 수 있게 합니다. 주소창에는 나타나지 않습니다.
 */

/**
 * URL 파라미터에서 문자열 값을 읽습니다.
 * @param {string} key  파라미터 이름
 * @param {string} fallback  값이 없을 때 반환할 기본값
 * @returns {string}
 */
export function readParam(key, fallback) {
  const params = new URLSearchParams(pageAddress.search);
  const val = params.get(key);
  return val !== null && val !== "" ? val : fallback;
}

/**
 * URL 파라미터에서 불리언 값을 읽습니다.
 * "0" 또는 "false" 이면 false, 나머지는 true.
 * @param {string} key
 * @param {boolean} fallback
 * @returns {boolean}
 */
export function readBool(key, fallback = true) {
  const params = new URLSearchParams(pageAddress.search);
  const val = params.get(key);
  if (val === null) return fallback;
  return val !== "0" && val !== "false";
}

/**
 * 공유용 주소의 파라미터를 갱신합니다.
 * @param {Record<string, string|number|boolean>} map  { key: value } 형태
 */
export function writeParams(map) {
  const params = new URLSearchParams(pageAddress.search);
  for (const [key, value] of Object.entries(map)) {
    params.set(key, String(value));
  }
  pageAddress.replace(`${window.location.pathname}?${params.toString()}`);
}

/**
 * 공유용 주소에서 지정한 파라미터를 제거합니다.
 * @param {string[]} keys  제거할 파라미터 이름 목록
 */
export function deleteParams(keys) {
  const params = new URLSearchParams(pageAddress.search);
  keys.forEach((key) => params.delete(key));
  const query = params.toString();
  pageAddress.replace(query ? `${window.location.pathname}?${query}` : window.location.pathname);
}
