// 입력칸 값을 주소에 담아 공유 링크로 복원한다. 처음 값과 달라진 칸만 담아 주소를 짧게 유지한다.
// 칸은 data-{prefix}-이름, data-{prefix}-이름="회사", data-{prefix}="이름" 가운데 하나로 구분한다.
const LEAVE_OUT = /preset|panel|group|mode-group|field/;

export function shareFormUrl(root, prefix) {
  const fields = [...root.querySelectorAll("input, select")].flatMap((el) => {
    const own = el.getAttribute(`data-${prefix}`);
    if (own) return [{ el, key: own }];
    const attr = [...el.attributes].find((a) => a.name.startsWith(`data-${prefix}-`) && !LEAVE_OUT.test(a.name));
    if (!attr) return [];
    const name = attr.name.slice(`data-${prefix}-`.length);
    return [{ el, key: attr.value ? `${name}.${attr.value}` : name }];
  });
  const read = (el) => (el.type === "checkbox" ? (el.checked ? "1" : "0") : el.value.replace(/,/g, ""));
  const defaults = new Map(fields.map(({ el, key }) => [key, read(el)]));

  const params = new URLSearchParams(location.search);
  fields.forEach(({ el, key }) => {
    if (!params.has(key)) return;
    const value = params.get(key);
    if (el.type === "checkbox") el.checked = value === "1";
    else if (el.tagName === "SELECT") {
      if (![...el.options].some((option) => option.value === value)) return;
      el.value = value;
    } else {
      if (value === "" || !Number.isFinite(Number(value))) return;
      el.value = value;
    }
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  });

  const sync = () => {
    const next = new URLSearchParams();
    fields.forEach(({ el, key }) => {
      const value = read(el);
      if (value !== defaults.get(key)) next.set(key, value);
    });
    const query = next.toString();
    history.replaceState(null, "", query ? `${location.pathname}?${query}` : location.pathname);
  };
  root.addEventListener("input", () => setTimeout(sync));
  root.addEventListener("change", () => setTimeout(sync));
  return sync;
}
