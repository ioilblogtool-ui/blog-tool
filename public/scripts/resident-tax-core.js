// 주민세 계산식 (DOM 없음). 화면 스크립트와 빌드 시 기본값이 함께 쓴다.
function getCorporationBasicTax(capitalAmount, corporationType) {
  if (corporationType === "other") return 50_000;
  if (capitalAmount > 5_000_000_000) return 200_000;
  if (capitalAmount > 3_000_000_000) return 100_000;
  return 50_000;
}

export function calcResidentTax(input, today = new Date()) {
  // 지방교육세: 원칙 10%, 인구 50만 이상 시는 25% (지방세법 §151①)
  const eduPercent = input.isLargeCity ? 25 : 10;
  const isIndividual = input.taxpayerType === "individual";
  const isIndividualBusiness = input.taxpayerType === "individualBusiness";
  const isCorporation = input.taxpayerType === "corporation";

  const individualBaseTax = isIndividual && !input.isIndividualExempt ? input.individualBaseTax : 0;
  const individualEduTax = Math.round((individualBaseTax * eduPercent) / 100);
  const individualTotal = individualBaseTax + individualEduTax;

  const revenueBase = input.isVatExempt ? input.totalRevenue : input.vatBase;
  const isIndividualBusinessTaxable = isIndividualBusiness && revenueBase >= 80_000_000;
  const isBusinessSubject = isCorporation || isIndividualBusinessTaxable;

  const businessBasicTax = isBusinessSubject
    ? isCorporation
      ? getCorporationBasicTax(input.capitalAmount, input.corporationType)
      : 50_000
    : 0;

  const isFloorTaxApplied = isBusinessSubject && input.businessFloorArea > 330;
  const floorRate = input.isPollutionFacility ? 500 : 250;
  const businessFloorTax = isFloorTaxApplied ? Math.round(input.businessFloorArea * floorRate) : 0;
  const businessEduTax = Math.round((businessBasicTax * eduPercent) / 100);
  const businessTotal = businessBasicTax + businessFloorTax + businessEduTax;

  const monthlyAveragePayroll = !isIndividual ? input.last12MonthsPayroll / 12 : 0;
  const isEmployeeTaxTarget = monthlyAveragePayroll > 180_000_000;
  const employeeTax = isEmployeeTaxTarget ? Math.round(input.currentMonthPayroll * 0.005) : 0;

  const totalTax = individualTotal + businessTotal + employeeTax;
  const dueDate = new Date(2026, 7, 31);
  const daysUntilDue = Math.ceil((dueDate.getTime() - today.getTime()) / 86400000);

  return {
    taxpayerType: input.taxpayerType,
    eduPercent,
    individualBaseTax,
    individualEduTax,
    individualTotal,
    isBusinessSubject,
    businessBasicTax,
    isFloorTaxApplied,
    businessFloorArea: input.businessFloorArea,
    floorRate,
    businessFloorTax,
    businessEduTax,
    businessTotal,
    monthlyAveragePayroll,
    isEmployeeTaxTarget,
    currentMonthPayroll: input.currentMonthPayroll,
    employeeTax,
    totalTax,
    dueLabel: "2026년 8월 31일",
    statusLabel: daysUntilDue >= 0 ? `마감까지 ${daysUntilDue}일` : "납부기한 경과",
  };
}
