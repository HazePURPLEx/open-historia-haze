// Written by tools/scene-maker-heads/many.py from heads.json: every whole head there is. `who`: whose body it goes on; `bald`: it wears our hairstyles; `hair`: the colour of its own, for what is to be like it; `does` and `not`: what can be set on it (page/heads.js); `family`: the family of faces it is of, so that "Surprise me" may pick it (people/anyhead.js), `skins`: shades of its own skin that look right on it, `irises`: the eye colours, where not all of its family do, and `age`, where that is not about 29.
export const WHOLE_HEADS = [
  { key: "sophie", name: "Sophie", who: "her", picture: "sophie.head.webp", hair: "#6b5847", does: ["face", "eyes"], not: ["age", "browThickness"] },
  { key: "hazel", name: "Hazel", who: "her", picture: "hazel.head.webp", bald: true, family: "white", skins: ["#e7b49d", "#cb9b7f", "#b58a71"], does: ["face", "skin", "eyes"], not: ["age", "browThickness"] },
  { key: "woman-30-black-1", name: "Amara", who: "her", picture: "woman-30-black-1.head.webp", bald: true, family: "african", skins: ["#99694e", "#865a3f", "#785038", "#664530", "#4f3628"], does: ["face", "skin", "eyes"], not: ["age", "browThickness"] },
  { key: "man-35-white-1", name: "Callum", who: "him", picture: "man-35-white-1.head.webp", bald: true, does: ["face", "skin", "eyes"], not: ["age", "browThickness"] },
  { key: "woman-30-white-1", name: "Freya", who: "her", picture: "woman-30-white-1.head.webp", bald: true, family: "white", skins: ["#d39c7c", "#c69375", "#ae7e5e", "#9b7054"], does: ["face", "skin", "eyes"], not: ["age", "browThickness"] },
  { key: "man-40-south-asian-1", name: "Arjun", who: "him", picture: "man-40-south-asian-1.head.webp", bald: true, does: ["face", "skin", "eyes"], not: ["age", "browThickness"] },
  { key: "man-30-black-1", name: "Marcus", who: "him", picture: "man-30-black-1.head.webp", bald: true, does: ["face", "skin", "eyes"], not: ["age", "browThickness"] },
  { key: "woman-28-east-asian-1", name: "Mina", who: "her", picture: "woman-28-east-asian-1.head.webp", bald: true, family: "eastasian", skins: ["#e1b398", "#c59a7b", "#b0896d"], does: ["face", "skin", "eyes"], not: ["age", "browThickness"] },
  { key: "woman-27-south-asian-1", name: "Anika", who: "her", picture: "woman-27-south-asian-1.head.webp", bald: true, family: "mideast", skins: ["#b68466", "#a07152", "#8e6549", "#79563f"], does: ["face", "skin", "eyes"], not: ["age", "browThickness"] },
  { key: "woman-27-white-1", name: "Clara", who: "her", picture: "woman-27-white-1.head.webp", bald: true, family: "white", skins: ["#efb397", "#d19a7a", "#bb896d"], does: ["face", "skin", "eyes"], not: ["age", "browThickness"] },
  { key: "woman-28-white-1", name: "Astrid", who: "her", picture: "woman-28-white-1.head.webp", bald: true, family: "white", skins: ["#d8a79b", "#be907d", "#a98070"], irises: ["blue", "grey", "green"], does: ["face", "skin", "eyes"], not: ["age", "browThickness"] },
  { key: "woman-30-south-asian-1", name: "Leila", who: "her", picture: "woman-30-south-asian-1.head.webp", bald: true, does: ["face", "skin", "eyes"], not: ["age", "browThickness"] },
  { key: "woman-30-white-2", name: "Sienna", who: "her", picture: "woman-30-white-2.head.webp", bald: true, does: ["face", "skin", "eyes"], not: ["age", "browThickness"] },
  { key: "woman-55-white-1", name: "Vivian", who: "her", picture: "woman-55-white-1.head.webp", bald: true, does: ["face", "skin", "eyes"], not: ["age", "browThickness"] },
  { key: "woman-28-latina-1", name: "Elena", who: "her", picture: "woman-28-latina-1.head.webp", bald: true, does: ["face", "skin", "eyes"], not: ["age", "browThickness"] },
  { key: "woman-25-black-1", name: "Imani", who: "her", picture: "woman-25-black-1.head.webp", bald: true, does: ["face", "skin", "eyes"], not: ["age", "browThickness"] },
];
