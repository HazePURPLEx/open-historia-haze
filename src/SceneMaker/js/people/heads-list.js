// Written by tools/scene-maker-heads/many.py from heads.json: every whole head there is. `who`: whose body it goes on; `bald`: it wears our hairstyles; `does` and `not`: what can be set on it (page/heads.js).
export const WHOLE_HEADS = [
  { key: "sophie", name: "Sophie", who: "her", picture: "sophie.head.webp", does: ["face", "eyes"], not: ["age", "browThickness"] },
  { key: "hazel", name: "Hazel", who: "her", picture: "hazel.head.webp", bald: true, does: ["face", "skin", "eyes"], not: ["age", "browThickness"] },
];
