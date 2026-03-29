import { groupItemsForOptimization } from "./groupItems.js";
import { optimizeWithJoinedLeftovers } from "./optimizeWithJoinedLeftovers.js";

/**
 * Build procurement rows using multi-stock optimization
 *
 * @param {Array} items - raw items from store
 * @param {number[]} availableStocks - selected stock lengths (meters)
 * @param {boolean} allowJoin - whether join leftovers is enabled
 */


export function buildProcurementRows(items, availableStocks, allowJoin = false) {
  const groups = groupItemsForOptimization(items);
  const rows = [];
  const excludedItems = []

  groups.forEach((group) => {
    const maxStock = Math.max(...availableStocks);
    const longestPiece = Math.max(...group.pieces);

    if (longestPiece > maxStock) {
      excludedItems.push({
        label: group.label,
        required: longestPiece,
        maxStock
      });
      return; // skip optimizer
    }

    const result = optimizeWithJoinedLeftovers({
      pieces: group.pieces,
      availableStocks,
      allowJoin
    });

    console.log("JOIN MODE BAR LAYOUTS:", result.finalResult.barLayouts);

    const { finalResult } = result;

    finalResult.usages.forEach((usage) => {
      const wasteValue = allowJoin
        ? finalResult.totalWaste
        : usage.waste;

      rows.push({
        key: `${group.key}-${usage.stockLength}`,
        label: group.label,
        sectionKey: group.sectionKey,

        stockLength: usage.stockLength,
        stockQty: usage.count,

        waste: wasteValue,
        wastePercent: finalResult.wastePercent,
         barLayouts: finalResult.barLayouts.filter(
          b => b.stockLength === usage.stockLength
        )
        
      });
    });1

      // 🔹 JOINED BARS (MUST BE INSIDE groups.forEach)
  const joinedBars = finalResult.barLayouts.filter(b => b.isJoined);

  joinedBars.forEach((joinedBar) => {
    rows.push({
      key: `${group.key}-joined-${joinedBar.stockLength}`,
      label: `${group.label} (Joined)`,
      sectionKey: group.sectionKey,
      stockLength: joinedBar.stockLength,
      stockQty: 1,
      waste: joinedBar.waste,
      wastePercent: 0,
      barLayouts: [joinedBar],
      isJoined: true
    });
  });

  });


  return {rows, excludedItems};
}
