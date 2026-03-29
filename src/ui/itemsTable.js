// src/ui/itemsTable.js

import { getItems, removeItem } from "../core/itemsStore.js";
import { calculateItemWeight } from "../core/weightCalculator.js";
import { renderTypeSummary } from "./typeSummary.js";
import {refreshUI} from "../main.js";
import { formatWeight } from "../utils/weightUtils.js";




const tableContainer = document.getElementById("items-table");

function formatItemDisplay(item) {
  const unitText = item.unit === "mm" ? "mm" : "m";

  switch (item.type) {
   case "tube": {
  const width = Number(item.width);
  const height = Number(item.height);

  const isSquare = width === height;

  return {
    typeLabel: isSquare ? "Square Tube" : "Rectangular Tube",
    size: `${width} × ${height} mm`,
    thickness: `${item.thickness} mm`,
    length: `${item.length} ${item.unit}`,
    qty: item.qty
  };
}

    case "pipe":
      return {
        typeLabel: "Pipe",
        size: `Ø${item.od} mm`,
        thickness: `${item.thickness} mm`,
        length: `${item.length} ${item.unit}`,
        qty: item.qty
      };

      case "flat":
          return {
            typeLabel: "Flat Bar",
            size: `${item.width} mm`,
            thickness: `${item.thickness} mm`,
            length: `${item.length} ${item.unit}`,
            qty: item.qty
          };

      case "round":
          return {
            typeLabel: "Round Bar",
            size: `Ø${item.diameter} mm`,
            thickness: "-",
            length: `${item.length} ${item.unit}`,
            qty: item.qty
          };

        case "angle":
            return {
              typeLabel: "Angle",
              size: `${item.legA} × ${item.legB} mm`,
              thickness: `${item.thickness} mm`,
              length: `${item.length} ${item.unit}`,
              qty: item.qty
            };

    default:
      return {
        typeLabel: item.type,
        size: "-",
        thickness: "-",
        length: "-",
        qty: item.qty || "-"
      };
  }
}


/**
 * Renders the items table
 */
export function renderItemsTable() {
  const items = getItems();
  let grandTotalWeight = 0;
  tableContainer.innerHTML = "";

  if (items.length === 0) {
    tableContainer.innerHTML =
      '<p class="text-sm text-gray-500">No items added yet.</p>';
    return;
  }

  const table = document.createElement("table");
  table.className =
    "w-full border border-gray-300 text-sm border-collapse";

  const thead = document.createElement("thead");
thead.innerHTML = `
  <tr class="bg-slate-700">
    <th class="border px-3 py-2 text-white">#</th>
    <th class="border px-3 py-2 text-white">Item</th>
    <th class="border px-3 py-2 text-white">Size</th>
    <th class="border px-3 py-2 text-white">Thk</th>
    <th class="border px-3 py-2 text-white">Length</th>
    <th class="border px-3 py-2 text-white">Qty</th>
    <th class="border px-3 py-2 text-center text-white">Wt / Item</th>
    <th class="border px-3 py-2 text-center text-white">Total Wt</th>
    <th class="border px-3 py-2 text-center text-white">Action</th>  
  </tr>
`;

  const tbody = document.createElement("tbody");

items.forEach((item, index) => {
  const row = document.createElement("tr");
  const display = formatItemDisplay(item);

  const { singleWeight, totalWeight } = calculateItemWeight(item);
  grandTotalWeight += totalWeight;


  row.innerHTML = `
    <td class="border px-3 py-2 text-center">${index + 1}</td>
    <td class="border px-3 py-2 font-medium text-center">${display.typeLabel}</td>
    <td class="border px-3 py-2 text-center">${display.size}</td>
    <td class="border px-3 py-2 text-center">${display.thickness}</td>
    <td class="border px-3 py-2 text-center">${display.length}</td>
    <td class="border px-3 py-2 text-center">${display.qty}</td>
    <td class="border px-3 py-2 text-center">${formatWeight(singleWeight.toFixed(2))}</td>
    <td class="border px-3 py-2 text-center">${formatWeight(totalWeight.toFixed(2))}</td>
    <td class="border px-3 py-2 text-center">
      <button class="text-red-600 hover:text-red-800 font-bold" data-index="${index}" title="Delete item">✕</button>
    </td>
  `;

 const deleteBtn = row.querySelector("button[data-index]");

if (deleteBtn) {
  deleteBtn.addEventListener("click", () => {
    removeItem(index);
    refreshUI()
  });
}

  tbody.appendChild(row);
});


  table.appendChild(thead);
  table.appendChild(tbody);

  const tfoot = document.createElement("tfoot");

  tfoot.innerHTML = `
    <tr class="bg-slate-700 font-semibold">
      <td class="border px-3 py-2 text-center text-white" colspan="7">
        Total Weight
      </td>
      <td class="border px-3 py-2 text-center text-white font-bold">
        ${formatWeight(grandTotalWeight.toFixed(2))}
      </td>
      <td class="border px-3 py-2 text-center text-white">
        
      </td>
    </tr>
  `;

  table.appendChild(tfoot);

  tableContainer.appendChild(table);
  renderTypeSummary();
}
