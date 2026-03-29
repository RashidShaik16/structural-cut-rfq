// src/core/optimization/optimizeStock.js

/**
 * First-Fit Decreasing stock optimization
 * @param {number[]} pieces - required cut lengths (meters)
 * @param {number} stockLength - standard stock length (meters)
 */
export function optimizeStock(pieces, stockLength) {
  // Defensive copy + sort descending
  const sortedPieces = [...pieces].sort((a, b) => b - a);

  const stocks = [];

  sortedPieces.forEach((piece) => {
    let placed = false;

    for (let stock of stocks) {
      if (stock.remaining >= piece) {
        stock.cuts.push(piece);
        stock.remaining -= piece;
        placed = true;
        break;
      }
    }

    if (!placed) {
      stocks.push({
        cuts: [piece],
        remaining: stockLength - piece,
      });
    }
  });

  const stockCount = stocks.length;

  const totalWaste = stocks.reduce(
    (sum, stock) => sum + stock.remaining,
    0
  );

  const totalStockLength = stockCount * stockLength;

  const wastePercent =
    totalStockLength > 0
      ? (totalWaste / totalStockLength) * 100
      : 0;

  return {
    stockCount,
    stocks, // keep for future visualizations
    totalWaste,
    wastePercent,
  };
}
