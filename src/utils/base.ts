export const normalizedBase = import.meta.env.BASE_URL.endsWith("/")
  ? import.meta.env.BASE_URL
  : `${import.meta.env.BASE_URL}/`;

// 외부 URL(https://, mailto: 등)은 그대로 두고, 사이트 내부 경로에만 base 를 붙인다.
const ABSOLUTE_URL = /^(?:[a-z][a-z\d+.-]*:|\/\/)/i;

export const withBase = (path: string) =>
  ABSOLUTE_URL.test(path) ? path : `${normalizedBase}${path.replace(/^\//, "")}`;
