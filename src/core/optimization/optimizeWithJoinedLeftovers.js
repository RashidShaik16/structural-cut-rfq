import { optimizeStockMulti } from "./optimizeStockMulti.js";

/**
 * Optimization with optional "join leftovers" logic.
 * Join mode uses FABRICATION-REALISTIC waste accounting.
 */
export function optimizeWithJoinedLeftovers({
  pieces,
  availableStocks,
  allowJoin,
  joinLossPercent = 0.10,
  minJoinableLength = 0.3 // meters (~1 ft)
}) {
  // 1️⃣ Base optimization (unchanged)
  const baseResult = optimizeStockMulti(
    [...pieces],
    [...availableStocks]
  );

  // 🔹 Capture one representative bar layout for visuals (safe, read-only)
const sampleUsage = baseResult.usages?.[0] || null;


  // Join disabled → return base result
  if (!allowJoin) {
    return {
      baseResult,
      finalResult: baseResult,
      joinAnalysis: { enabled: false }
    };
  }


  const baseBars = baseResult.usages.reduce(
    (s, u) => s + u.count,
    0
  );

  // 🔹 Clone layouts to inspect real overflow
const baseLayouts = [...baseResult.barLayouts];

// 🔹 Identify overflow bar (largest waste)
let overflowIndex = 0;
let maxWaste = -Infinity;

baseLayouts.forEach((b, i) => {
  if (b.waste > maxWaste) {
    maxWaste = b.waste;
    overflowIndex = i;
  }
});

// 🔹 Extract overflow bar
const overflowBar = baseLayouts[overflowIndex];

// 🔹 Real overflow waste
const overflowWaste = overflowBar.waste;

// 🔹 Joinable leftover comes from other bars only
const joinableWaste =
  baseResult.totalWaste - overflowWaste;

  // If only one bar, nothing to join
  if (baseBars <= 1) {
    return {
      baseResult,
      finalResult: baseResult,
      joinAnalysis: {
        enabled: true,
        savedStocks: 0
      }
    };
  }



  if (joinableWaste < minJoinableLength) {
    return {
      baseResult,
      finalResult: baseResult,
      joinAnalysis: {
        enabled: true,
        savedStocks: 0,
        note: "Not enough joinable leftover"
      }
    };
  }

  // Apply welding loss
  const usableJoinedLength =
    joinableWaste * (1 - joinLossPercent);

  // 4️⃣ Absorb OVERFLOW pieces (largest first)
  const piecesDesc = [...pieces].sort((a, b) => b - a);

  let joinedRemaining = usableJoinedLength;
  let absorbed = 0;

  for (const p of piecesDesc) {
    if (p <= joinedRemaining) {
      joinedRemaining -= p;
      absorbed++;
    }
  }

  if (absorbed === 0) {
    return {
      baseResult,
      finalResult: baseResult,
      joinAnalysis: {
        enabled: true,
        savedStocks: 0
      }
    };
  }

  // 5️⃣ FINAL PROCUREMENT RESULT (BUILT CLEAN)
  const finalBars = baseBars - 1; // save exactly one bar

  const weldingLoss = joinableWaste * joinLossPercent;
  const finalUnusedRemainder = joinedRemaining;
  const trueWaste = weldingLoss + finalUnusedRemainder;

  const stockLength = overflowBar.stockLength;
  const purchasedLength = stockLength * finalBars;



baseLayouts.forEach((b, i) => {
  if (b.waste > maxWaste) {
    maxWaste = b.waste;
    overflowIndex = i;
  }
});


// 🔹 Remove overflow layout
baseLayouts.splice(overflowIndex, 1);

// 🔹 Create joined bar layout using REAL cuts
const joinedBarLayout = {
  stockLength: usableJoinedLength,
  cuts: overflowBar.cuts.slice(),   // 🔥 REAL DATA
  waste: finalUnusedRemainder,
  isJoined: true,
  sourceLeftovers: joinableWaste,
  weldLoss: weldingLoss
};



// 🔹 Append joined bar
const updatedBarLayouts = [
  ...baseLayouts,
  joinedBarLayout
];

return {
  baseResult,
  finalResult: {
    usages: [
      {
        stockLength,
        count: finalBars,
        waste: trueWaste,
        cuts: sampleUsage?.cuts || []
      }
    ],
    totalWaste: trueWaste,
    wastePercent:
      purchasedLength > 0
        ? (trueWaste / purchasedLength) * 100
        : 0,

    // 🔑 updated bar layouts including joined bar
    barLayouts: updatedBarLayouts
  },

  joinAnalysis: {
    enabled: true,
    baseBars,
    finalBars,
    joinableWaste,
    weldingLoss,
    finalUnusedRemainder,
    absorbedPieces: absorbed,
    savedStocks: 1
  }
};
}
