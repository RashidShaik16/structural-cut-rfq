export function formatWeight(kg) {
  if (!kg || isNaN(kg)) {
    return "0.00 kg / 0.0 lb";
  }

  const lb = kg * 2.2046226218;

  return `${kg} kgs / ${lb.toFixed(1)} lbs`;
}
