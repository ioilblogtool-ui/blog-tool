(function () {
  const payloadScript = document.getElementById("sevbPayload");
  if (!payloadScript) return;
  const payload = JSON.parse(payloadScript.textContent || "{}");
  const { hynixRankPresets, samsungRankPresets, samsungDivisions, psMultipliersByYear, dsAgreement } = payload;

  const hynixRankSelect = document.getElementById("sevbHynixRank");
  const samsungRankSelect = document.getElementById("sevbSamsungRank");
  const samsungDivisionSelect = document.getElementById("sevbSamsungDivision");
  const yearSelect = document.getElementById("sevbYear");
  const scenarioSelect = document.getElementById("sevbScenario");

  if (!hynixRankSelect || !samsungRankSelect || !samsungDivisionSelect || !yearSelect || !scenarioSelect) return;

  const scenarioKeyMap = { CONSERVATIVE: "conservative", BASE: "base", AGGRESSIVE: "aggressive" };

  function scenarioLabel(code) {
    return code === "CONSERVATIVE" ? "보수적" : code === "BASE" ? "기준" : "공격적";
  }

  function calcHynix() {
    const rank = hynixRankPresets.find((r) => r.code === hynixRankSelect.value);
    const yearData = psMultipliersByYear[yearSelect.value];
    const psMultiple = yearData[scenarioKeyMap[scenarioSelect.value]];
    // SK하이닉스 PS는 연봉이 아니라 "기준급(연봉/20)"에 배수를 곱하는 구조 (sk-hynix-bonus.js와 동일 산식)
    const psBaseSalary = rank.defaultSalary / 20;
    const bonus = Math.round(psBaseSalary * psMultiple);
    document.getElementById("sevbHynixResult").textContent = bonus.toLocaleString("ko-KR") + "원";
    document.getElementById("sevbHynixRate").textContent = "PS " + psMultiple.toFixed(2) + "배 · " + scenarioLabel(scenarioSelect.value);
  }

  function calcSamsung() {
    const rank = samsungRankPresets.find((r) => r.code === samsungRankSelect.value);
    const division = samsungDivisions.find((d) => d.code === samsungDivisionSelect.value);
    const scenarioKey = scenarioSelect.value;
    // 2026년은 이미 지급됐으므로 기준 시나리오에 실제 지급률(DS 47% 등)을 쓴다
    const usePaidRate = yearSelect.value === "2026" && scenarioKey === "BASE";
    const rateFraction = usePaidRate ? division.actual2026Rate : division.scenarioRates[scenarioKey];
    // DS 는 2027년 지급분부터 OPI 상한(50%)에 특별경영성과급(메모리 기준 추정)을 더한다
    const useAgreement = division.code === "DS" && yearSelect.value !== "2026" && dsAgreement;
    const ratePercent = (useAgreement ? dsAgreement.opiRate : rateFraction) * 100;
    const special = useAgreement ? rank.defaultSalary * dsAgreement.specialRateByScenario[scenarioKey] : 0;
    const bonus = Math.round((rank.defaultSalary * ratePercent) / 100 + special);
    document.getElementById("sevbSamsungResult").textContent = bonus.toLocaleString("ko-KR") + "원";
    document.getElementById("sevbSamsungRate").textContent = "OPI " + ratePercent.toFixed(1) + "%" + (useAgreement ? " + 특별경영성과급" : "") + " · " + (usePaidRate ? "기준(2026년 지급률)" : scenarioLabel(scenarioKey));
  }

  function updateDivisionWarning() {
    const warning = document.getElementById("sevbDivisionWarning");
    if (!warning) return;
    warning.hidden = samsungDivisionSelect.value === "DS";
  }

  function recalcAll() {
    calcHynix();
    calcSamsung();
    updateDivisionWarning();
  }

  [hynixRankSelect, samsungRankSelect, samsungDivisionSelect, yearSelect, scenarioSelect].forEach((el) => {
    el.addEventListener("change", recalcAll);
  });

  recalcAll();
})();
