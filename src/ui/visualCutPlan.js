import { buildProcurementRows } from "../core/optimization/buildProcurementRows.js";
import { getItems } from "../core/itemsStore.js";

/**
 * Render Visual Cut Plan
 * Uses barLayouts from optimizer (single source of truth)
 */
export function renderVisualCutPlan(selectedStocks) {
  const container = document.getElementById("visual-cut-plan");
  if (!container) return;

  container.innerHTML = "";

  const items = getItems();
  if (!items.length || !selectedStocks.length) return;

  const allowJoin =
    document.querySelector('input[name="join-option"]:checked')?.value === "yes";

  const { rows } = buildProcurementRows(items, selectedStocks, allowJoin);
  // 🔥 Find maximum stock length for proportional scaling
  const maxStockLength = Math.max(
        ...rows.flatMap(row =>
          row.barLayouts.map(bar => bar.stockLength)
        )
      );

  if (!rows.length) return;

  container.innerHTML = `
    <div class="max-w-6xl mx-auto mt-16 px-4">
      <h2 class="text-2xl font-semibold text-gray-900">Visual Cut Plan</h2>
      <p class="mt-2 text-gray-600">
        A visual representation of how each stock bar is actually cut,
        based strictly on the optimizer result.
      </p>
      <div class="mt-8 space-y-6" id="visual-bars"></div>
    </div>
  `;

  const body = container.querySelector("#visual-bars");

  rows.forEach(row => {
    if (!Array.isArray(row.barLayouts) || !row.barLayouts.length) return;

    // 🔑 Group identical bars visually
    const patternMap = new Map();

    row.barLayouts.forEach(bar => {
      const key =
        `${bar.stockLength}|` +
        `${bar.cuts.join(",")}|` +
        `${bar.waste.toFixed(3)}`;

      if (!patternMap.has(key)) {
       patternMap.set(key, {
          stockLength: bar.stockLength,
          cuts: bar.cuts,
          waste: bar.waste,
          isJoined: bar.isJoined || false,
          count: 0
        });
      }

      patternMap.get(key).count += 1;
    });

    patternMap.forEach(pattern => {
      const block = document.createElement("div");
      block.className =
        "mb-4 rounded-lg border border-gray-200 bg-white px-3 py-2 shadow-sm";

      block.innerHTML = `
        <div class="flex items-center justify-between px-3 py-2">
          <div>
            <div class="font-medium text-gray-900">${row.label}</div>
            <div class="text-sm text-gray-500">
              Stock: ${metersToFeetLabel(row.stockLength)}
            </div>
          </div>
          <div class="text-sm font-medium text-gray-700">
             ${pattern.count} ${pattern.count > 1 ? "Nos" : "No"}
          </div>
        </div>

       ${renderBar(
            pattern.cuts,
            pattern.waste,
            pattern.stockLength,
            pattern.isJoined,
            maxStockLength
          )}
      `;

      body.appendChild(block);
    });
  });
}

/**
 * Render one stock bar
 */
function renderBar(cuts, waste, stockLength, isJoined = false,  maxStockLength) {
  const segments = [];

  cuts.forEach(len => {
    segments.push({
      type: "piece",
      length: len
    });
  });

  if (waste > 0) {
    segments.push({
      type: "waste",
      length: waste
    });
  }

  return `
    <div class="relative h-12 overflow-hidden rounded-md border border-gray-400 flex" style="width:${(stockLength / maxStockLength) * 100}%">
      ${segments
        .map(seg => {
          const width = (seg.length / stockLength) * 100;
          const pieceColor = isJoined
            ? "bg-emerald-500 text-white"
            : "bg-blue-500 text-white";

          const wasteColor = "bg-gray-300 text-gray-700";

          const color =
            seg.type === "waste" ? wasteColor : pieceColor;
            
          return `
            <div
              class="flex items-center justify-center text-xs font-medium ${color}"
              style="width:${width}%; height:100%;"
            >
              ${metersToFeet(seg.length)} ft
            </div>
          `;
        })
        .join("")}
    </div>
  `;
}


function metersToFeet(m) {
  return (m / 0.3048).toFixed(2);
}

function metersToFeetLabel(meters) {
  const feet = meters / 0.3048;
  return `${feet.toFixed(2)} ft (${meters.toFixed(3)} m)`;
}



export function clearVisualCutPlan() {
  const container = document.getElementById("visual-cut-plan");
  if (container) {
    container.innerHTML = "";
  }
}
