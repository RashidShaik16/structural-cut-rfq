// src/main.js

import { renderDynamicFields } from "./ui/inputForm.js";
import { addItem } from "./core/itemsStore.js";
import { renderItemsTable } from "./ui/itemsTable.js";
import { renderTypeSummary } from "./ui/typeSummary.js";
import { renderProcurementTable } from "./ui/procurementTable.js";
import { renderVisualCutPlan, clearVisualCutPlan } from "./ui/visualCutPlan.js";

// Global variable for stock options
let selectedStockLengths = [];
let isOptimized = false;

// helper function to grab selected stock options
function getSelectedStockLengths() {
  const checkboxes = document.querySelectorAll(
    'input[type="checkbox"][value]'
  );

  selectedStockLengths = Array.from(checkboxes)
    .filter((cb) => cb.checked)
    .map((cb) => Number(cb.value));

  return selectedStockLengths;
}

// Grab optimize button
const optimizeBtn = document.getElementById("optimize-btn");
const procurementSection = document.getElementById("procurement-section");

// Adding functionality to the optimize button
optimizeBtn.addEventListener("click", () => {
  const stocks = getSelectedStockLengths();

  if (stocks.length === 0) {
    alert("Please select at least one stock length.");
    return;
  }

  isOptimized = true;

  procurementSection.classList.remove("hidden");
  optimizeBtn.textContent = "Re-optimize";

  // For now, just re-render procurement table
  renderProcurementTable(stocks);
  renderVisualCutPlan(stocks);

  const visualPlan = document.getElementById("visual-cut-plan");
if (visualPlan) {
  visualPlan.classList.remove("hidden");
}
});

// Reset optimize text on change in checkbox
document
  .querySelectorAll('input[type="checkbox"][value]')
  .forEach((cb) => {
    cb.addEventListener("change", () => {
      isOptimized = false;
      procurementSection.classList.add("hidden");
      optimizeBtn.textContent = "Optimize";
      clearVisualCutPlan()
    });
  });

document
  .querySelectorAll('input[name="join-option"]')
  .forEach((radio) => {
    radio.addEventListener("change", () => {
      isOptimized = false;
      procurementSection.classList.add("hidden");
      optimizeBtn.textContent = "Optimize";
      clearVisualCutPlan();
    });
  });



// Items lists
const itemTypeSelect = document.getElementById("item-type");
const addButton = document.getElementById("add-item-btn");

if (itemTypeSelect) {
  itemTypeSelect.addEventListener("change", (e) => {
    const selectedType = e.target.value;
    renderDynamicFields(selectedType);
  });
}

if (addButton) {
  addButton.addEventListener("click", () => {
  const selectedType = itemTypeSelect.value;

  // 1️⃣ Validate item type
  if (!selectedType || selectedType === "") {
    return;
  }

  const dynamicFields = document.querySelectorAll(
    "#dynamic-fields input, #dynamic-fields select"
  );

  const itemData = {
    type: selectedType,
  };

  let isValid = true;

  dynamicFields.forEach((field) => {
    const value = field.value.trim();

    // Ignore unit field (always has value)
    if (field.name === "unit") {
      itemData[field.name] = value;
      return;
    }

    // Validate required fields
    if (value === "" || Number(value) <= 0) {
      isValid = false;
      return;
    }

    itemData[field.name] = value;
  });

  // 2️⃣ Stop if validation fails
  if (!isValid) {
    return;
  }


  // Build a machine-safe sectionKey
let sectionKey = "";

if (itemData.type === "tube") {
  sectionKey = `tube|${itemData.width}|${itemData.height}|${itemData.thickness}|${itemData.unit}`;
} else if (itemData.type === "pipe") {
  sectionKey = `pipe|${itemData.od}|${itemData.thickness}|${itemData.unit}`;
} else if (itemData.type === "angle") {
  sectionKey = `angle|${itemData.legA}|${itemData.legB}|${itemData.thickness}|${itemData.unit}`;
} else if (itemData.type === "flat") {
  sectionKey = `flat|${itemData.width}|${itemData.thickness}|${itemData.unit}`;
} else if (itemData.type === "round") {
  sectionKey = `round|${itemData.diameter}|${itemData.unit}`;
}

// attach it to the item
itemData.sectionKey = sectionKey;

  // 3️⃣ Add item only if valid
  addItem(itemData);
  refreshUI()

  // Hide Visual Plan when new item added
const visualPlan = document.getElementById("visual-cut-plan");
if (visualPlan) {
  visualPlan.innerHTML = "";
  visualPlan.classList.add("hidden");
}
  
});

}


export function refreshUI() {
  renderItemsTable();
  renderTypeSummary();
  renderProcurementTable();
  isOptimized = false;
  procurementSection.classList.add("hidden");
  optimizeBtn.textContent = "Optimize";

}


export function updateItemsDependentSections(itemCount) {
  const itemsList = document.getElementById("items-list");
  const stockOptions = document.getElementById("stock-options-selector");

  if (itemCount > 0) {
    itemsList.classList.remove("hidden");
    stockOptions.classList.remove("hidden");
  } else {
    itemsList.classList.add("hidden");
    stockOptions.classList.add("hidden");
  }
}




