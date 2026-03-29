// src/core/optimization/groupItems.js

/**
 * Generate a unique key for optimization grouping
 * Grouped by type + geometry (size + thickness)
 */
function getGroupKey(item) {
  if (item.type === "tube") {
    return `tube-${item.width}x${item.height}x${item.thickness}`;
  }

  if (item.type === "pipe") {
    return `pipe-${item.od}x${item.thickness}`;
  }

  if (item.type === "angle") {
    return `angle-${item.legA}x${item.legB}x${item.thickness}`;
  }

  if (item.type === "round") {
    return `round-${item.diameter}`;
  }

  if (item.type === "flat") {
    return `flat-${item.width}x${item.thickness}`;
  }

  return item.type;
}


/**
 * Human-readable label for procurement table
 */
function getGroupLabel(item) {
  if (item.type === "tube") {
    const w = Number(item.width);
    const h = Number(item.height);
    const label = w === h ? "Square Tube" : "Rectangular Tube";
    return `${label} ${w} × ${h} × ${item.thickness}`;
  }

  if (item.type === "pipe") {
    return `Pipe Ø${item.od} × ${item.thickness}`;
  }

  if (item.type === "angle") {
    return `Angle ${item.legA} × ${item.legB} × ${item.thickness}`;
  }

  if (item.type === "round") {
    return `Round Bar Ø${item.diameter}`;
  }

  if (item.type === "flat") {
    return `Flat Bar ${item.width} × ${item.thickness}`;
  }

  return item.type;
}


/**
 * Group items for stock optimization
 */
export function groupItemsForOptimization(items) {
  const groups = {};

  items.forEach((item) => {
    const key = getGroupKey(item);

    if (!groups[key]) {
      groups[key] = {
        key,
        type: item.type,
        label: getGroupLabel(item),
        sectionKey: item.sectionKey,
        pieces: [], // list of required cut lengths
      };
    }

    const length = item.unit === "mm" ? Number(item.length) / 1000 : item.unit === "ft" ? Number(item.length) * 0.3048 : Number(item.length);


    // Expand qty into individual pieces
    for (let i = 0; i < Number(item.qty); i++) {
      groups[key].pieces.push(length);
    }
  });

  return Object.values(groups);
}
