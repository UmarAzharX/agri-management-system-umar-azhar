export function dashboardFigures(records, today) {
  const { crops = [], equipment = [], attendance = [], expenses = [], buyers = [] } = records;
  const dateAtMidnight = value => Date.parse(value + "T00:00:00Z");
  const serviceDue = equipment.filter(item => {
    const since = item.lastServiceDate || item.purchaseDate;
    const days = (dateAtMidnight(today) - dateAtMidnight(since)) / 86400000;
    return days >= Number(item.serviceIntervalDays);
  }).length;
  const profits = crops.map(crop => {
    const sales = buyers.filter(row => row.cropId === crop.id);
    const costs = expenses.filter(row => row.cropId === crop.id);
    const expenseCents = costs.reduce((sum, row) => sum + Math.round(Number(row.amount) * 100), 0);
    const complete = sales.every(row => row.saleAmount != null);
    const revenueCents = sales.reduce((sum, row) => sum + Math.round(Number(row.saleAmount) * 100), 0);
    return { crop, revenue: complete ? revenueCents / 100 : null, expenses: expenseCents / 100,
      profit: complete ? (revenueCents - expenseCents) / 100 : null };
  });
  return {
    dueCrops: crops.filter(crop => crop.cuttingDate <= today && Number(crop.harvestQty) === 0).length,
    present: attendance.filter(row => row.date === today && ["Present", "Half-day"].includes(row.status)).length,
    serviceDue, profits
  };
}
