// src/ui/inputForm.js

import { ITEM_TYPES } from "../config/itemTypes.js";

const dynamicFieldsContainer = document.getElementById("dynamic-fields");

/**
 * Renders input fields based on selected item type
 * @param {string} typeKey
 */
export function renderDynamicFields(typeKey) {
  // Clear previous fields
  dynamicFieldsContainer.innerHTML = "";

  // If no valid type selected, do nothing
  if (!ITEM_TYPES[typeKey]) return;

  const config = ITEM_TYPES[typeKey];

  // ===== Section image =====
  const imageWrapper = document.createElement("div");
  imageWrapper.className = "col-span-full flex justify-start mb-2";

  const img = document.createElement("img");
  img.src = `./assets/images/sections/${config.sectionImage}`;
  img.alt = `${config.label} section`;
  img.className = "h-16 md:h-20 object-contain";

  imageWrapper.appendChild(img);
  dynamicFieldsContainer.appendChild(imageWrapper);

  // ===== Input fields =====
  config.fields.forEach((field) => {
    const fieldWrapper = document.createElement("div");
    fieldWrapper.className = "flex flex-col";

    const label = document.createElement("label");
    label.textContent = field.label;
    label.className = "text-xs font-medium mb-1";

    let input;

    if (field.type === "select") {
      input = document.createElement("select");

      field.options.forEach((opt) => {
        const option = document.createElement("option");
        option.value = opt;
        option.textContent = opt;
        input.appendChild(option);
      });
    } else {
      input = document.createElement("input");
      input.type = field.type;
      input.placeholder = field.label;
    }

    input.name = field.name;
    input.className =
      "border rounded px-3 py-2 text-sm text-center focus:outline-none focus:ring-1 focus:ring-blue-500";

    fieldWrapper.appendChild(label);
    fieldWrapper.appendChild(input);

    dynamicFieldsContainer.appendChild(fieldWrapper);
  });
}
