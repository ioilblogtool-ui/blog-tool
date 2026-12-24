// 주소 끝이 #thailand 같은 나라 이름이면 그 항목을 펼쳐서 보여 준다. 합치기 전 나라별 페이지의 주소도 여기로 온다.
function openTarget(id) {
  const target = id && document.getElementById(id);
  const group = target?.closest(".kvsa-detail");
  if (!group) return;
  document.querySelectorAll(".kvsa-detail").forEach((el) => { el.open = el === group; });
  if (target.matches("details")) target.open = true;
  target.scrollIntoView();
}

window.addEventListener("hashchange", () => openTarget(location.hash.slice(1)));

// 이미 같은 #주소에 있으면 hashchange가 생기지 않으므로 클릭도 처리한다.
document.querySelectorAll('.kvsa-page a[href^="#"]').forEach((link) => {
  link.addEventListener("click", () => {
    if (link.hash === location.hash) openTarget(link.hash.slice(1));
  });
});

openTarget(location.hash.slice(1));
