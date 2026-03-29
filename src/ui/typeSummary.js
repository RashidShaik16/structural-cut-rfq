// src/ui/typeSummary.js

import { getItems } from "../core/itemsStore.js";
import { calculateItemWeight } from "../core/weightCalculator.js";
import { formatWeight } from "../utils/weightUtils.js";


function getDisplayType(item) {
  if (item.type === "tube") {
    const w = Number(item.width);
    const h = Number(item.height);
    return w === h ? "Square Tube" : "Rectangular Tube";
  }

  if (item.type === "pipe") return "Pipe";
  if (item.type === "angle") return "Angle";
  if (item.type === "beam-IS") return "Beam";
  if (item.type === "channel-IS") return "Channel";
  if (item.type === "round") return "Round Bar";
  if (item.type === "flat") return "Flat Bar";

  return item.type;
}

export function renderTypeSummary() {
  const items = getItems();
  const summaryContainer = document.getElementById("type-summary");

  if (!summaryContainer || items.length === 0) return;

  summaryContainer.innerHTML = "";

  const summaryMap = {};
  let grandTotal = 0;

  items.forEach((item) => {
    const typeLabel = getDisplayType(item);
    const { totalWeight } = calculateItemWeight(item);

    summaryMap[typeLabel] = (summaryMap[typeLabel] || 0) + totalWeight;
    grandTotal += totalWeight;
  });

  const wrapper = document.createElement("div");
  wrapper.className =
    "max-w-md mt-6 rounded-lg border shadow-sm bg-white";

  const header = document.createElement("div");
  header.className =
    "bg-gray-100 px-4 py-3 font-semibold text-center text-sm";
  header.textContent = "Material Weight Breakdown";

  wrapper.appendChild(header);

  Object.entries(summaryMap).forEach(([type, weight]) => {
    const row = document.createElement("div");
    row.className =
      "flex justify-between items-center px-4 py-2 border-t text-sm";

    row.innerHTML = `
      <span class="text-gray-700">Total ${type}: </span>
      <span class="font-medium ml-2">
        ${formatWeight(weight.toFixed(1))}
      </span>
    `;

    wrapper.appendChild(row);
  });

  const totalRow = document.createElement("div");
  totalRow.className =
    "flex justify-between items-center px-4 py-3 border-t font-semibold bg-gray-100";

  totalRow.innerHTML = `
    <span>Total Weight: </span>
    <span class="ml-2">${formatWeight(grandTotal.toFixed(1))}</span>
  `;

  wrapper.appendChild(totalRow);
  summaryContainer.appendChild(wrapper);
}
