// src/core/weightCalculator.js

/**
 * Convert length to meters
 */
function toMeters(length, unit) {
  switch (unit) {
    case "mm":
      return length / 1000;
    case "ft":
      return length * 0.3048;
    case "meter":
    default:
      return length;
  }
}

/**
 * Calculate weight for Tube item
 * Density of steel = 7850 kg/m3
 */
function calculateTubeWeight(item) {
  const width = Number(item.width) / 1000;
  const height = Number(item.height) / 1000;
  const thickness = Number(item.thickness) / 1000;
  const length = toMeters(Number(item.length), item.unit);

  const outerArea = width * height;
  const innerArea =
    (width - 2 * thickness) * (height - 2 * thickness);

  const crossSectionArea = outerArea - innerArea;
  const volume = crossSectionArea * length;

  const singleWeight = volume * 7850;
  const totalWeight = singleWeight * Number(item.qty);

  return { singleWeight, totalWeight };
}

/**
 * Calculate weight for Pipe item
 */
function calculatePipeWeight(item) {
  const od = Number(item.od) / 1000;
  const thickness = Number(item.thickness) / 1000;
  const length = toMeters(Number(item.length), item.unit);

  const id = od - 2 * thickness;

  const crossSectionArea =
    (Math.PI / 4) * (od * od - id * id);

  const volume = crossSectionArea * length;

  const singleWeight = volume * 7850;
  const totalWeight = singleWeight * Number(item.qty);

  return { singleWeight, totalWeight };
}


function calculateFlatWeight(item) {
  const width = Number(item.width) / 1000;
  const thickness = Number(item.thickness) / 1000;
  const length = toMeters(Number(item.length), item.unit);

  const crossSectionArea = width * thickness;
  const volume = crossSectionArea * length;

  const singleWeight = volume * 7850;
  const totalWeight = singleWeight * Number(item.qty);

  return { singleWeight, totalWeight };
}


function calculateRoundWeight(item) {
  const diameter = Number(item.diameter) / 1000;
  const length = toMeters(Number(item.length), item.unit);

  const crossSectionArea = (Math.PI / 4) * diameter * diameter;
  const volume = crossSectionArea * length;

  const singleWeight = volume * 7850;
  const totalWeight = singleWeight * Number(item.qty);

  return { singleWeight, totalWeight };
}


function calculateAngleWeight(item) {
  const legA = Number(item.legA) / 1000;
  const legB = Number(item.legB) / 1000;
  const thickness = Number(item.thickness) / 1000;
  const length = toMeters(Number(item.length), item.unit);

  const crossSectionArea = (legA + legB - thickness) * thickness;
  const volume = crossSectionArea * length;

  const singleWeight = volume * 7850;
  const totalWeight = singleWeight * Number(item.qty);

  return { singleWeight, totalWeight };
}


/**
 * Main dispatcher
 */
export function calculateItemWeight(item) {
  switch (item.type) {
    case "tube":
      return calculateTubeWeight(item);

    case "pipe":
      return calculatePipeWeight(item);

    case "flat":
      return calculateFlatWeight(item);

    case "round":
      return calculateRoundWeight(item);

    case "angle":
      return calculateAngleWeight(item);

    default:
      return { singleWeight: 0, totalWeight: 0 };
  }
}

