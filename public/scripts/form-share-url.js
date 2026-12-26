// 입력칸 값을 주소에 담아 공유 링크로 복원한다. 처음 값과 달라진 칸만 담아 주소를 짧게 유지한다.

const LEAVE_OUT = /preset|panel|group|field/;

function readField(els) {
  const el = els[0];
  if (el.type === "radio") return els.find((radio) => radio.checked)?.value ?? "";
  if (el.type === "checkbox") return el.checked ? "1" : "0";
  return el.value.replace(/,/g, "");
}

/** 주소에서 온 값을 칸에 넣는다. 칸에 맞지 않는 값이면 false. */
function writeField(els, value) {
  const el = els[0];
  let target = el;
  if (el.type === "radio") {
    target = els.find((radio) => radio.value === value);
    if (!target) return false;
    target.checked = true;
  } else if (el.type === "checkbox") {
    el.checked = value === "1";
  } else if (el.tagName === "SELECT") {
    if (![...el.options].some((option) => option.value === value)) return false;
    el.value = value;
  } else if (el.type === "date") {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    el.value = value;
  } else {
    if (value === "" || !Number.isFinite(Number(value))) return false;
    el.value = value;
  }
  target.dispatchEvent(new Event("input", { bubbles: true }));
  target.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
}

function share(root, fields) {
  const defaults = new Map(fields.map(({ els, key }) => [key, readField(els)]));
  const params = new URLSearchParams(location.search);
  fields.forEach(({ els, key }) => {
    if (params.has(key)) writeField(els, params.get(key));
  });

  const sync = () => {
    const next = new URLSearchParams();
    fields.forEach(({ els, key }) => {
      const value = readField(els);
      if (value !== defaults.get(key)) next.set(key, value);
    });
    const query = next.toString();
    history.replaceState(null, "", query ? `${location.pathname}?${query}` : location.pathname);
  };
  root.addEventListener("input", () => setTimeout(sync));
  root.addEventListener("change", () => setTimeout(sync));
  // 초기화·예시 버튼은 입력 이벤트 없이 값을 바꾸므로 눌린 뒤에도 맞춘다.
  document.addEventListener("click", (event) => {
    if (event.target.closest?.("button")) setTimeout(sync);
  });
  return sync;
}

/** 칸을 data-{prefix}-이름, data-{prefix}-이름="회사", data-{prefix}="이름" 가운데 하나로 구분하는 화면 */
export function shareFormUrl(root, prefix) {
  const fields = [...root.querySelectorAll("input, select")].flatMap((el) => {
    const own = el.getAttribute(`data-${prefix}`);
    if (own) return [{ els: [el], key: own }];
    const attr = [...el.attributes].find((a) => a.name.startsWith(`data-${prefix}-`) && !LEAVE_OUT.test(a.name));
    if (!attr) return [];
    const name = attr.name.slice(`data-${prefix}-`.length);
    return [{ els: [el], key: attr.value ? `${name}.${attr.value}` : name }];
  });
  return share(root, fields);
}

/** 칸을 id 나 라디오 name 으로 구분하는 화면. map 은 { 주소 이름: id 또는 라디오 name } */
export function shareInputs(map) {
  const fields = Object.entries(map).flatMap(([key, id]) => {
    const el = document.getElementById(id);
    const els = el ? [el] : [...document.querySelectorAll(`input[type="radio"][name="${id}"]`)];
    return els.length ? [{ els, key }] : [];
  });
  return share(document, fields);
}
