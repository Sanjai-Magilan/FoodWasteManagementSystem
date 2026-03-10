import PDFDocument from 'pdfkit';

const startOfDay = (date) => {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
};

const getRange = (period) => {
  const end = new Date();
  const start = new Date(end);

  if (period === 'monthly') {
    start.setDate(end.getDate() - 29);
  } else {
    start.setDate(end.getDate() - 6);
  }

  return { start: startOfDay(start), end };
};

const formatDateKey = (date) => date.toISOString().slice(0, 10);

const inRange = (dateValue, range) => {
  const date = new Date(dateValue);
  return date >= range.start && date <= range.end;
};

const buildTopItems = (foodItems) => {
  const totals = foodItems.reduce((acc, item) => {
    acc[item.itemName] = (acc[item.itemName] || 0) + (item.quantityKg || 0);
    return acc;
  }, {});

  return Object.entries(totals)
    .map(([itemName, kg]) => ({ itemName, kg: Number(kg.toFixed(2)) }))
    .sort((a, b) => b.kg - a.kg)
    .slice(0, 5);
};

const buildDonationTrend = (suppliers, itemsBySupplier, range) => {
  const map = {};

  suppliers.forEach((supplier) => {
    const key = formatDateKey(new Date(supplier.createdAt));
    const donatedKg = (itemsBySupplier[supplier.id] || []).reduce((sum, item) => sum + (item.quantityKg || 0), 0);
    map[key] = (map[key] || 0) + donatedKg;
  });

  const trend = [];
  const iter = new Date(range.start);
  while (iter <= range.end) {
    const key = formatDateKey(iter);
    trend.push({ date: key, donatedKg: Number((map[key] || 0).toFixed(2)) });
    iter.setDate(iter.getDate() + 1);
  }

  return trend;
};

const pickMostWastedItems = (wasteData) => {
  const categories = Object.entries(wasteData?.categories || {});
  return categories
    .map(([itemName, kg]) => ({ itemName, kg }))
    .sort((a, b) => b.kg - a.kg)
    .slice(0, 3);
};

export const generateReport = (store, period = 'weekly') => {
  const range = getRange(period);
  const suppliersInRange = store.suppliers.filter((supplier) => inRange(supplier.createdAt, range));
  const supplierIds = new Set(suppliersInRange.map((supplier) => supplier.id));

  const itemsInRange = store.foodItems.filter((item) => supplierIds.has(item.supplierId));
  const pickupsInRange = store.pickups.filter((pickup) => inRange(pickup.requestedAt || pickup.pickupTime, range));

  const itemsBySupplier = store.foodItems.reduce((acc, item) => {
    if (!acc[item.supplierId]) {
      acc[item.supplierId] = [];
    }
    acc[item.supplierId].push(item);
    return acc;
  }, {});

  const totalFoodDonatedKg = itemsInRange.reduce((sum, item) => sum + (item.quantityKg || 0), 0);
  const totalFoodCollectedKg = pickupsInRange.reduce((sum, pickup) => sum + (pickup.collectedKg || 0), 0);
  const pickupsCompleted = pickupsInRange.filter((pickup) => pickup.status === 'Completed').length;
  const activeNgos = new Set(pickupsInRange.map((pickup) => pickup.ngoId)).size;

  const topDonated = buildTopItems(itemsInRange);
  const topFoodItem = topDonated[0]?.itemName || 'N/A';

  return {
    period,
    generatedAt: new Date().toISOString(),
    dateRange: {
      from: range.start.toISOString(),
      to: range.end.toISOString()
    },
    totalFoodDonatedKg: Number(totalFoodDonatedKg.toFixed(2)),
    totalFoodCollectedKg: Number(totalFoodCollectedKg.toFixed(2)),
    pickupsCompleted,
    activeNgos,
    topFoodItem,
    mostDonatedFoodItems: topDonated,
    mostWastedFoodItems: pickMostWastedItems(store.wasteData),
    donationTrend: buildDonationTrend(suppliersInRange, itemsBySupplier, range)
  };
};

export const reportToCsv = (report) => {
  const headers = ['metric', 'value'];
  const rows = [
    ['period', report.period],
    ['generated_at', report.generatedAt],
    ['from', report.dateRange.from],
    ['to', report.dateRange.to],
    ['total_food_donated_kg', report.totalFoodDonatedKg],
    ['total_food_collected_kg', report.totalFoodCollectedKg],
    ['pickups_completed', report.pickupsCompleted],
    ['active_ngos', report.activeNgos],
    ['top_food_item', report.topFoodItem]
  ];

  report.mostDonatedFoodItems.forEach((item, index) => {
    rows.push([`most_donated_${index + 1}`, `${item.itemName} (${item.kg} kg)`]);
  });

  report.mostWastedFoodItems.forEach((item, index) => {
    rows.push([`most_wasted_${index + 1}`, `${item.itemName} (${item.kg} kg)`]);
  });

  report.donationTrend.forEach((trendPoint) => {
    rows.push([`trend_${trendPoint.date}`, trendPoint.donatedKg]);
  });

  return [headers, ...rows]
    .map((row) =>
      row
        .map((cell) => {
          const value = String(cell).replace(/"/g, '""');
          return value.includes(',') ? `"${value}"` : value;
        })
        .join(',')
    )
    .join('\n');
};

export const reportToPdfBuffer = (report) =>
  new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 40 });
    const chunks = [];

    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    doc.fontSize(18).text(`${report.period.toUpperCase()} REPORT`, { align: 'center' });
    doc.moveDown();
    doc.fontSize(11);
    doc.text(`Generated At: ${report.generatedAt}`);
    doc.text(`Date Range: ${report.dateRange.from} to ${report.dateRange.to}`);
    doc.moveDown();

    doc.text(`Total Food Donated: ${report.totalFoodDonatedKg} kg`);
    doc.text(`Total Food Collected: ${report.totalFoodCollectedKg} kg`);
    doc.text(`Pickups Completed: ${report.pickupsCompleted}`);
    doc.text(`Active NGOs: ${report.activeNgos}`);
    doc.text(`Top Food Item: ${report.topFoodItem}`);
    doc.moveDown();

    doc.fontSize(13).text('Most Donated Food Items');
    doc.fontSize(11);
    report.mostDonatedFoodItems.forEach((item) => doc.text(`- ${item.itemName}: ${item.kg} kg`));

    doc.moveDown();
    doc.fontSize(13).text('Most Wasted Food Items');
    doc.fontSize(11);
    report.mostWastedFoodItems.forEach((item) => doc.text(`- ${item.itemName}: ${item.kg} kg`));

    doc.end();
  });
