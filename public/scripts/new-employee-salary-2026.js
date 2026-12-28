import { estimateSalaryNet } from "./payroll-estimate-2026-core.js";

const byId = (id) => document.getElementById(id);
const { rows, shown } = JSON.parse(byId("nesData").textContent);
const num = (n) => n.toLocaleString("ko-KR");
const [salary, query, type, body] = ["nesSalary", "nesQuery", "nesType", "nesPublicRows"].map(byId);

function renderSalary() {
  const annualMan = Math.min(100_000, Math.max(0, Number(salary.value) || 0));
  const net = annualMan ? Math.round(estimateSalaryNet(annualMan * 10_000).monthlyNet / 10_000) : 0;
  byId("nesNet").textContent = `${num(Math.max(0, net))}만 원`;
  byId("nesLower").textContent = `${num(rows.filter((row) => row[2] < annualMan).length)}곳`;
}

function cell(tag, text, note) {
  const el = document.createElement(tag);
  el.textContent = text;
  if (tag === "th") el.scope = "row";
  if (note) {
    const span = document.createElement("span");
    span.className = "ph-table__note";
    span.textContent = note;
    el.append(span);
  }
  return el;
}

function renderRows() {
  const word = query.value.replace(/\s/g, "").toLowerCase();
  const found = rows
    .map((row, index) => ({ row, rank: index + 1 }))
    .filter(({ row }) => (!type.value || row[1] === type.value) && row[0].replace(/\s/g, "").toLowerCase().includes(word));
  const visible = found.slice(0, shown);
  body.replaceChildren(...visible.map(({ row, rank }) => {
    const tr = document.createElement("tr");
    tr.append(cell("th", `${rank}. ${row[0]}`, row[1]), cell("td", `${num(row[2])}만`), cell("td", `${num(row[3])}만`));
    return tr;
  }));
  byId("nesCount").textContent = found.length
    ? `${num(found.length)}곳 중 ${num(visible.length)}곳을 보여 드립니다. 번호는 공공기관 ${num(rows.length)}곳 전체 순위입니다.`
    : "찾는 기관이 없습니다. 정식 이름의 일부만 넣어 보세요.";
}

salary.addEventListener("input", renderSalary);
query.addEventListener("input", renderRows);
type.addEventListener("change", renderRows);
renderSalary();
if (query.value || type.value) renderRows();
