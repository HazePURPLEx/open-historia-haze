/*! Open Historia — lets go of a shape's numbers once the graphics card has them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// three.js holds what it has given to the graphics card a second time, for as long as the shape lives: for a town that is hundreds of megabytes nobody looks at again. Only for shapes that never change.
// If the card loses its memory, which a driver that starts anew can do, it asks for everything once more. What was let go can't be given then, so whoever made the shape is told, and makes it anew.

/** `keep`: names of what somebody still reads afterwards ("position", "index"); `lost()`: the card asked again for what is gone. It is called once for a shape, and not while a picture is being drawn. */
export const letGo = (shape, { keep = [], lost = () => {} } = {}) => {
  if (!shape.boundingSphere) shape.computeBoundingSphere(); let told = false;
  function go() { if (this.array.length) { this.array = new this.array.constructor(0); return; } if (told) return; told = true; queueMicrotask(lost); }
  // (What is empty from the start is nothing that was lost.)
  for (const [name, one] of [...Object.entries(shape.attributes), ["index", shape.index]]) if (one?.count && !keep.includes(name)) one.onUpload(go);
  return shape;
};
