import { getItems } from "../core/itemsStore.js";
import { buildProcurementRows } from "../core/optimization/buildProcurementRows.js";
import { calculateItemWeight } from "../core/weightCalculator.js";
import { formatWeight } from "../utils/weightUtils.js";




function calculateProcurementWeight(row, items) {
  const matchedItem = items.find(
    (item) => item.sectionKey === row.sectionKey
  );

  if (!matchedItem) return { perStock: 0, total: 0 };

  // weight of ONE stock length
const perStockItem = {
  ...matchedItem,
  length: row.stockLength / 0.3048, // convert meters → feet
  qty: 1
};

  const perStockWeight =
    calculateItemWeight(perStockItem).totalWeight;

  // total weight
  const totalWeight = perStockWeight * row.stockQty;

  return {
    perStock: perStockWeight,
    total: totalWeight
  };
}




function formatStockLength(meters) {
  const ft = meters / 0.3048;
  return `${ft.toFixed(2)} ft (${meters.toFixed(3)} m)`;
}


export function renderProcurementTable(selectedStocks = []) {
  const container = document.getElementById("procurement-table");
  if (!container) return;

  container.innerHTML = "";

  const items = getItems();
  if (!items.length || !selectedStocks.length) return;

  const allowJoin = document.querySelector('input[name="join-option"]:checked')?.value === "yes";

  const { rows, excludedItems } = buildProcurementRows(items, selectedStocks, allowJoin);

// stock weight totals
const stockSummaryMap = {};
let grandTotalStockWeight = 0;

rows.forEach((row) => {

  // ❗ Skip joined bars (not full purchased stock)
  if (row.isJoined) return;

  const { total } = calculateProcurementWeight(row, items);

  stockSummaryMap[row.label] =
    (stockSummaryMap[row.label] || 0) + total;

  grandTotalStockWeight += total;
});


 if (!rows.length && !excludedItems.length) return;

  const table = document.createElement("table");
  table.className = "w-full border-collapse border text-sm";

  table.innerHTML = `
    <thead>
      <tr class="bg-blue-600">
        <th class="border px-3 py-2 text-center text-white">#</th>
        <th class="border px-3 py-2 text-left text-white">Item</th>
        <th class="border px-3 py-2 text-center text-white">Stock Length</th>
        <th class="border px-3 py-2 text-center text-white">Stock Qty</th>
       <th class="border px-3 py-2 text-center text-white">Wt / item</th>
        <th class="border px-3 py-2 text-center text-white">Total Wt</th>
        <th class="border px-3 py-2 text-center text-white">Waste (m)</th>
        <th class="border px-3 py-2 text-center text-white">Waste %</th>
      </tr>
    </thead>
    <tbody></tbody>
  `;

  const tbody = table.querySelector("tbody");

  let grandTotalWeight = 0;
  let grandTotalWaste = 0;
  let totalStockLengthPurchased = 0;

  rows.forEach((row, index) => {
    const tr = document.createElement("tr");
    const {perStock, total} = calculateProcurementWeight(row, items);

    if (!row.isJoined) {
    grandTotalWeight += total;
    grandTotalWaste += row.waste;
    totalStockLengthPurchased += row.stockLength * row.stockQty;
  }

    tr.innerHTML = `
      <td class="border px-3 py-2 text-center">${index + 1}</td>
      <td class="border px-3 py-2">${row.label}</td>
      <td class="border px-3 py-2 text-center">${formatStockLength(row.stockLength)}</td>
      <td class="border px-3 py-2 text-center">${row.stockQty}</td>
      <td class="border px-3 py-2 text-center">${formatWeight(perStock.toFixed(2))}</td>
      <td class="border px-3 py-2 text-center font-semibold">${formatWeight(total.toFixed(2))}</td>
      <td class="border px-3 py-2 text-center">${row.waste.toFixed(2)}</td>
      <td class="border px-3 py-2 text-center">${row.wastePercent.toFixed(1)}%</td>
    `;

    tbody.appendChild(tr);
  });

  const wastePercent =
  totalStockLengthPurchased > 0
    ? (grandTotalWaste / totalStockLengthPurchased) * 100
    : 0;

const tfoot = document.createElement("tfoot");

tfoot.innerHTML = `
  <tr class="bg-blue-600 font-semibold">
    <td class="border px-3 py-2 text-white text-center" colspan="5">
      Total Stock Weights
    </td>
    <td class="border px-3 py-2 text-white text-center font-bold">
      ${formatWeight(grandTotalWeight.toFixed(2))}
    </td>
    <td class="border px-3 py-2 text-white text-center">
      ${grandTotalWaste.toFixed(2)}
    </td>
    <td class="border px-3 py-2 text-white text-center">
      ${wastePercent.toFixed(1)}%
    </td>
  </tr>
`;

table.appendChild(tfoot);

  // 🚨 Show excluded items (length exceeded)
if (excludedItems.length) {
  const warningBox = document.createElement("div");
  warningBox.className =
    "mt-6 rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700";

  warningBox.innerHTML = `
    <div class="font-semibold mb-2">
      Some items were not optimized:
    </div>
    <ul class="list-disc pl-5 space-y-1">
      ${excludedItems
        .map(
          item => `
            <li>
              ${item.label} — Required ${item.required.toFixed(2)} m
              exceeds available stock length (${item.maxStock.toFixed(2)} m)
            </li>
          `
        )
        .join("")}
    </ul>
  `;

  container.appendChild(warningBox);
}
  container.appendChild(table);


  // Render Stock Weight Summary
if (Object.keys(stockSummaryMap).length) {

  const summaryContainer = document.createElement("div");
  summaryContainer.className = "mt-8 w-full md:w-[50%]";

  const summaryWrapper = document.createElement("div");
  summaryWrapper.className =
    "rounded-lg border shadow-sm bg-white";

  const header = document.createElement("div");
  header.className =
    "bg-gray-100 px-4 py-3 font-semibold text-center text-sm";
  header.textContent = "Stock Procurement Weight";

  summaryWrapper.appendChild(header);

  Object.entries(stockSummaryMap).forEach(([label, weight]) => {

    const rowDiv = document.createElement("div");
    rowDiv.className =
      "flex justify-between items-center px-4 py-2 border-t text-sm";

    rowDiv.innerHTML = `
      <span class="text-gray-700">${label}:</span>
      <span class="font-medium ml-2">
        ${formatWeight(weight.toFixed(1))}
      </span>
    `;

    summaryWrapper.appendChild(rowDiv);
  });

  const totalRow = document.createElement("div");
  totalRow.className =
    "flex justify-between items-center px-4 py-3 border-t font-semibold bg-gray-100";

  totalRow.innerHTML = `
    <span>Total Purchased Weight:</span>
    <span class="ml-2">
      ${formatWeight(grandTotalStockWeight.toFixed(1))}
    </span>
  `;

  summaryWrapper.appendChild(totalRow);

  summaryContainer.appendChild(summaryWrapper);

  container.appendChild(summaryContainer);
}
}
