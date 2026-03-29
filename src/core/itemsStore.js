// src/core/itemsStore.js
import {updateItemsDependentSections} from "../main.js"
const items = [];

/**
 * Add a new item to the store
 * @param {object} item
 */
export function addItem(item) {
  items.push(item);
  updateItemsDependentSections(items.length)
}

/**
 * Get all stored items
 * @returns {Array}
 */
export function getItems() {
  return [...items];
}

/**
 * Clear all items (for future use)
 */
export function clearItems() {
  items.length = 0;
}

/**
 * Remove item by index
 */
export function removeItem(index) {
  items.splice(index, 1);
  updateItemsDependentSections(items.length)
}
