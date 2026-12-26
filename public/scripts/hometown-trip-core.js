// 귀성길 교통수단 비교 (DOM 없음). 비용은 왕복, 시간은 문 앞에서 문 앞까지 편도.

export function calcTripCost(route, input, trafficScenarios) {
  const people = Math.max(1, input.adultCount + input.childCount);
  const localMinutes = input.homeToStationMinutes + input.stationToDestMinutes;
  const localCost = (input.homeToStationCost + input.stationToDestCost) * 2;

  const publicMode = (adultFare, childFare, minutes, adults = input.adultCount, children = input.childCount) => {
    const fareCost = (adultFare * adults + childFare * children) * 2;
    const localTransitCost = localCost * (adults + children);
    const totalCost = fareCost + localTransitCost;
    return { available: true, fareCost, localTransitCost, totalCost, perPersonCost: Math.round(totalCost / Math.max(1, adults + children)), rideDurationMin: minutes, totalDurationMin: minutes + localMinutes };
  };
  const train = (option, ...count) => (option ? publicMode(option.fareOneWay, option.childFareOneWay, option.durationMin, ...count) : null);
  // 일반고속은 초등학생까지 50% 할인. 우등·프리미엄은 할인하지 않는 것으로 본다.
  const bus = (...count) => (input.busTier === "premium"
    ? publicMode(route.busPremiumFareOneWay, route.busPremiumFareOneWay, route.busDurationMin, ...count)
    : publicMode(route.busGeneralFareOneWay, route.busGeneralFareOneWay / 2, route.busDurationMin, ...count));

  const fuelCost = Math.round(((route.distanceKm * 2) / input.fuelEfficiencyKmPerLiter) * input.fuelPricePerLiter);
  const cashCost = fuelCost + (input.tollFreeAssumption ? 0 : route.tollOneWay * 2) + input.parkingCost;
  const carTotal = cashCost + (input.includeVehicleMaintenance ? Math.round(route.distanceKm * 2 * input.maintenanceCostPerKm) : 0);
  const traffic = trafficScenarios[input.trafficScenario] || trafficScenarios.normal;
  const car = {
    cashCost,
    totalCost: carTotal,
    perPersonCost: Math.round(carTotal / people),
    durationMinLow: Math.round(route.carDurationMin * traffic.multiplierMin),
    durationMinHigh: Math.round(route.carDurationMin * traffic.multiplierMax),
  };

  const result = { ktx: train(route.ktx), srt: train(route.srt), bus: bus(), car };
  const publicModes = [["KTX", result.ktx], ["SRT", result.srt], ["고속버스", result.bus]]
    .filter(([, mode]) => mode)
    .map(([label, mode]) => ({ label, cost: mode.totalCost, duration: mode.totalDurationMin }));
  const all = [...publicModes, { label: "자가용", cost: carTotal, duration: (car.durationMinLow + car.durationMinHigh) / 2 }];
  const least = (list, key) => list.reduce((a, b) => (b[key] < a[key] ? b : a)).label;
  const cheapestPublic = least(publicModes, "cost");
  const publicFor = (adults) => (cheapestPublic === "KTX" ? train(route.ktx, adults, 0) : cheapestPublic === "SRT" ? train(route.srt, adults, 0) : bus(adults, 0)).totalCost;
  const breakevenPassengers = [1, 2, 3, 4, 5, 6, 7, 8].find((n) => carTotal <= publicFor(n)) ?? null;

  return { ...result, cheapestLabel: least(all, "cost"), fastestLabel: least(all, "duration"), breakevenPassengers };
}
