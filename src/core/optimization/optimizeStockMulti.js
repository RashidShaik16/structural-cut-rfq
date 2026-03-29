// src/core/optimization/optimizeStockMulti.js

const MIN_UTILIZATION = 0.65;




export function optimizeStockMulti(pieces, availableStocks) {
    let activeStock = null;
    let barLayouts = []
  if (!pieces.length || !availableStocks.length) {
    return { usages: [], totalWaste: 0, wastePercent: 0 };
  }

  // Fresh state per run
  let remnants = [];

  // Sort required pieces (descending)
  const remainingPieces = [...pieces].sort((a, b) => b - a);

  // Sort stocks descending (prefer longer)
  const stockOptions = [...availableStocks].sort((a, b) => b - a);

  const usagesMap = new Map();
  let totalStockLengthUsed = 0;
  let totalWaste = 0;

  const minPieceLength = () =>
    remainingPieces.length ? remainingPieces[remainingPieces.length - 1] : 0;

  // Pack helper
  const tryPack = (barLength) => {
    let remaining = barLength;
    const usedIdx = [];

    for (let i = 0; i < remainingPieces.length; i++) {
      if (remainingPieces[i] <= remaining) {
        remaining -= remainingPieces[i];
        usedIdx.push(i);
      }
    }

    return {
      usedIdx,
      count: usedIdx.length,
      waste: remaining,
    };
  };

  const canAllFitInSingleBar = (stockLength) => {
  let total = 0;
  for (const p of remainingPieces) {
    total += p;
  }
  return total <= stockLength;
};


  while (remainingPieces.length > 0) {
    /* ======================================================
       1️⃣ TRY REMNANTS FIRST (ONE ACTION ONLY)
    ====================================================== */

    remnants.sort((a, b) => a - b); // smallest first
    let remnantUsed = false;

    for (let i = 0; i < remnants.length; i++) {
      if (remnants[i] < remainingPieces[0]) continue;

      const pack = tryPack(remnants[i]);
      if (pack.count === 0) continue;

      // Remove used pieces
      for (let j = pack.usedIdx.length - 1; j >= 0; j--) {
        remainingPieces.splice(pack.usedIdx[j], 1);
      }

      const leftover = pack.waste;
      remnants.splice(i, 1);

      // Store new remnant if usable
      if (remainingPieces.length && leftover >= minPieceLength()) {
        remnants.push(leftover);
      }

      remnantUsed = true;
      break;
    }

    if (remnantUsed) continue;


    // 🔒 GUARD: check if remaining pieces can be satisfied by remnants individually
const canAllPiecesFitInRemnants = (() => {
  const tempRemnants = [...remnants].sort((a, b) => a - b);
  const tempPieces = [...remainingPieces].sort((a, b) => b - a);

  for (const piece of tempPieces) {
    const idx = tempRemnants.findIndex(r => r >= piece);
    if (idx === -1) return false;

    tempRemnants[idx] -= piece;
  }
  return true;
})();

if (canAllPiecesFitInRemnants) {
  continue; // do not open a new stock
}



    /* ======================================================
       2️⃣ OPEN NEW STOCK (UTILIZATION-BASED STEP-DOWN)
    ====================================================== */

    const largestPiece = remainingPieces[0];

    const feasibleStocks = stockOptions.filter(
      (len) => len >= largestPiece
    );

    if (!feasibleStocks.length) {
      throw new Error(`No stock can fit ${largestPiece} m`);
    }


    // Determine stock to use (lock until inefficient)
    if (activeStock === null || activeStock < largestPiece) {
      const smallestStock = feasibleStocks[feasibleStocks.length - 1];

      // 🔑 CONDITIONAL GLOBAL SCAN
      if (canAllFitInSingleBar(smallestStock)) {
        // Evaluate ALL feasible stocks
        let bestStock = feasibleStocks[0];
        let bestPack = tryPack(bestStock);

        for (let i = 1; i < feasibleStocks.length; i++) {
          const stock = feasibleStocks[i];
          const pack = tryPack(stock);

          const EPSILON = 0.0001;

          if (
            pack.count > bestPack.count ||
            (pack.count === bestPack.count &&
              pack.waste + EPSILON < bestPack.waste)
          ) {
            bestStock = stock;
            bestPack = pack;
          }
        }

        activeStock = bestStock;
      } else {
        // No active stock or cannot fit → must choose new
        const firstStock = feasibleStocks[0];
        const secondStock = feasibleStocks.length > 1 ? feasibleStocks[1] : null;

            if (secondStock) {
              const firstPack = tryPack(firstStock);
              const secondPack = tryPack(secondStock);

              const EPSILON = 0.0001;

              // Prefer more pieces
              if (secondPack.count > firstPack.count) {
                activeStock = secondStock;
              }
              // Same pieces → lower waste
              else if (secondPack.count === firstPack.count) {
                if (secondPack.waste + EPSILON < firstPack.waste) {
                  activeStock = secondStock;
                } else {
                  activeStock = firstStock;
                }
              }
              // Fewer pieces → keep longer stock
              else {
                activeStock = firstStock;
              }
            } else {
              // Only one feasible stock
              activeStock = firstStock;
            }
      }
  
} 

else {
  

  // Find next smaller stock
  const currentIndex = feasibleStocks.indexOf(activeStock);
  const nextStock =
    currentIndex >= 0 && currentIndex < feasibleStocks.length - 1
      ? feasibleStocks[currentIndex + 1]
      : null;

  if (nextStock) {
    const currentPack = tryPack(activeStock);
    const nextPack = tryPack(nextStock);


    // 🔑 CORE RULE: switch only if next stock wastes less
    const EPSILON = 0.0001;

    // Prefer stock that packs MORE pieces
    if (nextPack.count > currentPack.count) {
    activeStock = nextStock;
    }
    // If piece count is equal, prefer lower waste
    else if (nextPack.count === currentPack.count) {
    if (nextPack.waste + EPSILON < currentPack.waste) {
        activeStock = nextStock;
    }
    // If waste also equal → keep current (longer stock)
    }

  }
}

    const chosenStock = activeStock;


    const finalPack = tryPack(chosenStock);

    // 🔹 Capture cut lengths for this bar (for visuals only)
    const piecesSnapshot = remainingPieces.slice();

    const cutLengths = finalPack.usedIdx.map(
      idx => piecesSnapshot[idx]
    );


    barLayouts.push({
      stockLength: chosenStock,
      cuts: cutLengths.slice(),   // exact cuts for THIS bar
      waste: finalPack.waste
    });
      

    // Remove used pieces
    for (let i = finalPack.usedIdx.length - 1; i >= 0; i--) {
      remainingPieces.splice(finalPack.usedIdx[i], 1);
    }

    // 🔁 Reset activeStock if it can no longer fit the largest remaining piece
    if (activeStock !== null && remainingPieces.length > 0) {
    if (activeStock < remainingPieces[0]) {
        activeStock = null;
    }
    }


    // Store leftover as remnant
    if (remainingPieces.length && finalPack.waste >= minPieceLength()) {
      remnants.push(finalPack.waste);
    }

   
        if (!usagesMap.has(chosenStock)) {
      usagesMap.set(chosenStock, {
        stockLength: chosenStock,
        count: 0,
        waste: 0,
        cuts: cutLengths.slice() // representative only
      });
    }

    const usage = usagesMap.get(chosenStock);

    
    usage.count += 1;
    usage.waste += finalPack.waste;

    totalStockLengthUsed += chosenStock;
    totalWaste += finalPack.waste;
  }

  return {
    usages: Array.from(usagesMap.values()),
    totalWaste,
    wastePercent:
    totalStockLengthUsed > 0 ? (totalWaste / totalStockLengthUsed) * 100 : 0,
    barLayouts
  };
}
