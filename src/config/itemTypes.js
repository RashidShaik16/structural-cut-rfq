// src/config/itemTypes.js

export const ITEM_TYPES = {
  "tube": {
    label: "Rectangular Tube",
    sectionImage: "rec-tube.png",
    fields: [
      { name: "width", label: "Width (mm)", type: "number" },
      { name: "height", label: "Height (mm)", type: "number" },
      { name: "thickness", label: "Thick (mm)", type: "number" },
      { name: "length", label: "Length", type: "number" },
      { name: "unit", label: "Unit", type: "select", options: ["m", "mm", "ft"] },
      { name: "qty", label: "Quantity", type: "number" }
    ]
  },

  "pipe": {
    label: "Pipe",
    sectionImage: "pipe.png",
    fields: [
      { name: "od", label: "Outer Dia (mm)", type: "number" },
      { name: "thickness", label: "Thick (mm)", type: "number" },
      { name: "length", label: "Length", type: "number" },
      { name: "unit", label: "Unit", type: "select", options: ["m", "mm", "ft"] },
      { name: "qty", label: "Quantity", type: "number" }
    ]
  },

  flat: {
  label: "Flat Bar",
  sectionImage: "flat.png",
  fields: [
    { name: "width", label: "Width (mm)", type: "number" },
    { name: "thickness", label: "Thick (mm)", type: "number" },
    { name: "length", label: "Length", type: "number" },
    { name: "unit", label: "Unit", type: "select", options: ["m", "mm", "ft"] },
    { name: "qty", label: "Quantity", type: "number" }
  ]
},

round: {
  label: "Round Bar",
  sectionImage: "round.png",
  fields: [
    { name: "diameter", label: "Diameter (mm)", type: "number" },
    { name: "length", label: "Length", type: "number" },
    { name: "unit", label: "Unit", type: "select", options: ["m", "mm", "ft"] },
    { name: "qty", label: "Quantity", type: "number" }
  ]
},

angle: {
  label: "Angle",
  sectionImage: "angle.png",
  fields: [
    { name: "legA", label: "Leg A (mm)", type: "number" },
    { name: "legB", label: "Leg B (mm)", type: "number" },
    { name: "thickness", label: "Thick (mm)", type: "number" },
    { name: "length", label: "Length", type: "number" },
    { name: "unit", label: "Unit", type: "select", options: ["m", "mm", "ft"] },
    { name: "qty", label: "Quantity", type: "number" }
  ]
}
};
