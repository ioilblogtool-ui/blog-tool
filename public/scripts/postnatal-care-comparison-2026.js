const dataEl = document.getElementById("pncData");
const { questions, resultCopy } = JSON.parse(dataEl?.textContent || "{}");

const questionListEl = document.getElementById("pncQuestionList");
const resultTitleEl = document.getElementById("pncResultTitle");
const resultCopyEl = document.getElementById("pncResultCopy");
const resultCtaEl = document.getElementById("pncResultCta");

const answers = {};

// 병행은 예산과 일정이 되고, 조리원과 도우미 점수가 비슷할 때(3점 차 이내) 추천한다
function calculateResult(qs, ans) {
  const scores = { center: 0, helper: 0 };
  let hybridPossible = false;
  qs.forEach((q) => {
    const target = ans[q.id] === "yes" ? q.yesCareType : q.noCareType;
    if (target === "hybrid") hybridPossible = true;
    else if (target) scores[target] += q.weight;
  });
  if (hybridPossible && Math.abs(scores.center - scores.helper) <= 3) return "hybrid";
  return scores.center >= scores.helper ? "center" : "helper";
}

function renderResult() {
  const left = questions.length - Object.keys(answers).length;
  if (left > 0) {
    if (resultTitleEl) resultTitleEl.textContent = left === questions.length ? "질문에 답하면 추천이 표시됩니다" : `질문 ${left}개가 남았습니다`;
    if (resultCopyEl) resultCopyEl.textContent = "";
    if (resultCtaEl) resultCtaEl.style.display = "none";
    return;
  }

  const copy = resultCopy[calculateResult(questions, answers)];
  if (resultTitleEl) resultTitleEl.textContent = copy.title;
  if (resultCopyEl) resultCopyEl.textContent = copy.copy;
  if (resultCtaEl) {
    resultCtaEl.textContent = copy.cta;
    resultCtaEl.href = copy.href;
    resultCtaEl.style.display = "";
  }
}

function renderQuestions() {
  if (!questionListEl || !questions?.length) return;

  questionListEl.innerHTML = "";
  questions.forEach((q) => {
    const item = document.createElement("div");
    item.className = "pnc-question";

    const text = document.createElement("p");
    text.className = "pnc-question__text";
    text.textContent = q.question;

    const actions = document.createElement("div");
    actions.className = "pnc-question__actions";

    ["yes", "no"].forEach((val) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pnc-choice";
      btn.textContent = val === "yes" ? "예" : "아니오";
      btn.setAttribute("data-qid", q.id);
      btn.setAttribute("data-val", val);

      if (answers[q.id] === val) btn.classList.add("is-active");

      btn.addEventListener("click", () => {
        answers[q.id] = val;
        item.querySelectorAll(".pnc-choice").forEach((b) => {
          b.classList.toggle("is-active", b.getAttribute("data-val") === val);
        });
        renderResult();
      });

      actions.appendChild(btn);
    });

    item.appendChild(text);
    item.appendChild(actions);
    questionListEl.appendChild(item);
  });
}

renderQuestions();
renderResult();
