// 주소 끝의 #hanwha 같은 그룹 항목을 펼쳐서 보여 준다. 옛 그룹별 페이지 주소도 여기로 온다.
function openGroup(id) {
  const target = document.getElementById(id);
  if (!target?.matches(".gho-detail")) return;
  document.querySelectorAll(".gho-detail").forEach((el) => { el.open = el === target; });
  target.scrollIntoView();
}

window.addEventListener("hashchange", () => openGroup(location.hash.slice(1)));

// 이미 같은 #주소에 있으면 hashchange가 생기지 않으므로 클릭도 처리한다.
document.querySelectorAll('.gho-page a[href^="#"]').forEach((link) => {
  link.addEventListener("click", () => {
    if (link.hash === location.hash) openGroup(link.hash.slice(1));
  });
});

openGroup(location.hash.slice(1));
