/*! Open Historia — which icon a thing of his has on the map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Kinds, each its own icon … A field on the record, never read from a name; without one it has its category's icon" (docs/integration/one-map/plan.md,
// which HazePURPLEx said yes to, 2026-12-25). The field is `icon`, on a thing (character.js possessions) and on a business. Imports nothing.
export const MAP_LOOKS = Object.freeze({ home: "Home", warehouse: "Warehouse", tower: "Tower", island: "Island", car: "Car", boat: "Boat", plane: "Plane", office: "Office", cafe: "Café", shop: "Shop", lab: "Lab", base: "Base", robots: "Robots" });
// One of them by its key or its label, exactly; "" for anything else.
export const mapLook = (value) => {
  const said = String(value ?? "").trim().toLowerCase();
  return Object.keys(MAP_LOOKS).find((key) => key === said || MAP_LOOKS[key].toLowerCase() === said) || "";
};
