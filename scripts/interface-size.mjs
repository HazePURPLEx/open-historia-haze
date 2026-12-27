/*! Open Historia — the interface size, in every measure the screens are written in © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Settings > Interface size (src/runtime/interfaceSize.js) sets the size of the
// page's root letters, so everything measured in rem follows it. About half the
// screens are written in px, which nothing on the page can scale without also
// moving where a click lands on a map. So as the game is built (and in
// `npm run dev`) this rewrites the styles, never the source files:
//
//   1. px becomes the same length in rem: 12px is 0.75rem, which at 100% is
//      12px. Hairlines (under 3px) stay px.
//   2. Small letters get a floor for the sizes under 100%, so 80% stays
//      readable: letters of 10.5px or less keep their size, and larger ones
//      never go below 10.5px. At 100% and over both do nothing.
//
// It touches only what is certainly a style: .css files, CSS written in a
// string, `style={{...}}`, and objects with CSS-only names in them (two, or one
// holding a length).
// Canvas fonts, map styles, media queries, the names on the space map and
// measured positions (`${x}px`) are left as they are. A length computed in
// JavaScript is not seen here: use sized() from src/runtime/interfaceSize.js.
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const LEAST_PX = 3;
export const SMALLEST_LETTERS_PX = 10.5;
// Letters this large are still over the floor at 80%.
const NEEDS_FLOOR_PX = SMALLEST_LETTERS_PX / 0.8;

const tidy = (value) => String(Math.round(value * 1e5) / 1e5);
const remOf = (px) => `${tidy(px / 16)}rem`;

// Every px length in a CSS value, as rem. url(...) and quoted text are kept.
const PX = /url\([^)]*\)|"[^"]*"|'[^']*'|(?<![\w.#-])(-?(?:\d+\.?\d*|\.\d+))px\b/g;
export const pxToRem = (value) => String(value).replace(PX, (whole, px) => (px === undefined || Math.abs(Number(px)) < LEAST_PX ? whole : remOf(Number(px))));

// (The sizes styles.css sets for a phone, with the one for everywhere else.)
const SMALL_PRINT = /^\s*var\(--oh-small-print,\s*(\d*\.?\d+rem)\)\s*$/;
// One plain font size with its floor. A clamp(), an em or a var() is left alone.
export const withFloor = (size) => {
  const printed = SMALL_PRINT.exec(size);
  if (printed) return `var(--oh-small-print, ${withFloor(printed[1])})`;
  const found = /^\s*(\d*\.?\d+)rem\s*$/.exec(size);
  if (!found) return size;
  const px = Number(found[1]) * 16;
  if (px >= NEEDS_FLOOR_PX) return size;
  return px <= SMALLEST_LETTERS_PX ? `calc(${found[1]}rem * var(--oh-letters-keep, 1))` : `max(${found[1]}rem, var(--oh-letters-least, 0px))`;
};
// `font: italic 600 0.75rem/1.4 Figtree`: the size inside the shorthand.
const fontWithFloor = (value) => value.replace(/(?<![\w.(,])(\d*\.?\d+rem)(?=\s*\/|\s+[\w"'-])/, (size) => withFloor(size));

const valueFor = (name, value) => {
  const scaled = pxToRem(value);
  if (name === "fontSize" || name === "font-size") return withFloor(scaled);
  if (name === "font") return fontWithFloor(scaled);
  return scaled;
};

// CSS text. What stands between ( and ) after an @media, @container or
// @supports, or in a selector, is not a declaration and is kept.
export const styleText = (css) => String(css).replace(/(^|[;{]|\*\/)(\s*)([\w-]+)(\s*:\s*)([^;{}]+)(?=[;}]|$)/g, (whole, before, gap, name, colon, value) => `${before}${gap}${name}${colon}${valueFor(name.toLowerCase(), value)}`);
const isStyleText = (text) => /[\w\])*-]\s*\{\s*[\w-]+\s*:[^{}]*(\}|$)/.test(text) && /[\d.](px|rem)\b/.test(text);

// The CSS names whose bare number React writes as px.
const LENGTHS = new Set(`width height minWidth minHeight maxWidth maxHeight top right bottom left inset insetInline insetBlock
  padding paddingTop paddingRight paddingBottom paddingLeft paddingInline paddingBlock margin marginTop marginRight marginBottom marginLeft marginInline marginBlock
  gap rowGap columnGap borderRadius borderTopLeftRadius borderTopRightRadius borderBottomLeftRadius borderBottomRightRadius fontSize flexBasis letterSpacing textIndent
  scrollMargin scrollMarginTop scrollPadding outlineOffset`.split(/\s+/));
// And those that may hold a length in their text.
const TEXTS = new Set([...LENGTHS, ..."font flex border borderTop borderRight borderBottom borderLeft borderWidth boxShadow textShadow transform translate transformOrigin gridTemplateColumns gridTemplateRows gridTemplate gridAutoRows gridAutoColumns backgroundSize backgroundPosition background backdropFilter WebkitBackdropFilter filter lineHeight clipPath outline objectPosition strokeWidth".split(" ")]);
// Names nothing but a style has. Two of them make an object one.
const CERTAIN = new Set("fontSize fontFamily fontWeight fontStyle padding paddingTop paddingRight paddingBottom paddingLeft margin marginTop marginRight marginBottom marginLeft borderRadius border borderTop borderRight borderBottom borderLeft borderColor cursor alignItems alignContent alignSelf justifyContent justifyItems placeItems gridTemplateColumns gridColumn boxShadow zIndex whiteSpace flexDirection flexWrap flexShrink flex overflow overflowY overflowX overflowWrap backdropFilter letterSpacing lineHeight textAlign textTransform textOverflow boxSizing pointerEvents background backgroundColor minWidth maxWidth minHeight maxHeight".split(" "));

const nameOf = (property) => (property.type === "ObjectProperty" && !property.computed ? property.key.name ?? property.key.value ?? "" : "");

// Declarations with no braces round them: what `.style.cssText` is given, and a
// line of a stylesheet put together from an array.
const isDeclarations = (text) => /^\s*(?:[\w-]+\s*:\s*[^;{}]+;\s*)+\}?\s*$/.test(text) && /[\d.](px|rem)\b/.test(text);
// The names on the space map lie over its canvas, spaced by their size in px.
const KEPT_RULES = /\.oh-zoom-names\b/;

const editsIn = (code) => {
  const { parse } = require("@babel/parser");
  const ast = parse(code, { sourceType: "module", plugins: ["jsx"], errorRecovery: true });
  const edits = [];
  const put = (node, text) => { if (text !== code.slice(node.start, node.end)) edits.push([node.start, node.end, text]); };

  const value = (name, node, bare = true) => {
    if (!node) return;
    if (node.type === "StringLiteral") {
      const next = valueFor(name, node.value);
      if (next !== node.value) put(node, JSON.stringify(next));
    } else if (node.type === "TemplateLiteral") {
      for (const part of node.quasis) put(part, name === "font" ? fontWithFloor(pxToRem(code.slice(part.start, part.end))) : pxToRem(code.slice(part.start, part.end)));
    } else if (bare && LENGTHS.has(name) && (node.type === "NumericLiteral" || (node.type === "UnaryExpression" && node.operator === "-" && node.argument.type === "NumericLiteral"))) {
      const px = node.type === "NumericLiteral" ? node.value : -node.argument.value;
      if (Math.abs(px) >= LEAST_PX) put(node, JSON.stringify(valueFor(name, `${px}px`)));
    } else if (node.type === "ConditionalExpression") {
      value(name, node.consequent, bare); value(name, node.alternate, bare);
    } else if (node.type === "LogicalExpression") {
      value(name, node.left, bare); value(name, node.right, bare);
    }
  };

  const walk = (node, inStyle) => {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) { for (const one of node) walk(one, inStyle); return; }
    if (typeof node.type !== "string") return;
    let style = inStyle;
    if (node.type === "JSXAttribute") style = /style$/i.test(String(node.name?.name || ""));
    // (What a function inside a style is given is not the style.)
    else if (node.type === "CallExpression") style = false;
    if (node.type === "ObjectExpression") {
      const certain = node.properties.filter((one) => CERTAIN.has(nameOf(one)));
      const own = style || certain.length >= 2 || certain.some((one) => one.value.type === "StringLiteral" && /[\d.](px|rem)\b/.test(one.value.value));
      for (const property of node.properties) {
        const name = nameOf(property);
        if (own && (TEXTS.has(name) || name.startsWith("--")) && property.value.type !== "ObjectExpression") {
          value(name, property.value);
          // (Anything deeper, such as a function's own styles.)
          if (!["StringLiteral", "NumericLiteral", "TemplateLiteral"].includes(property.value.type)) continue;
        } else walk(property.type === "SpreadElement" ? property.argument : property.value ?? property.body, property.type === "SpreadElement" ? own : false);
      }
      return;
    }
    if (node.type === "StringLiteral" && (isStyleText(node.value) || isDeclarations(node.value))) { put(node, JSON.stringify(styleText(node.value))); return; }
    if (node.type === "StringLiteral" && SMALL_PRINT.test(node.value)) { put(node, JSON.stringify(withFloor(node.value))); return; }
    if (node.type === "TemplateLiteral" && isStyleText(node.quasis.map((one) => one.value.raw).join("0"))) {
      // Each piece on its own: a declaration cut by ${...} keeps its measured
      // part, and its px text around that is still scaled.
      for (const part of node.quasis) put(part, styleText(code.slice(part.start, part.end)));
      walk(node.expressions, false);
      return;
    }
    for (const key in node) {
      if (key === "loc" || key === "leadingComments" || key === "trailingComments" || key === "innerComments" || key === "extra" || key === "errors" || key === "tokens") continue;
      const child = node[key];
      if (child && typeof child === "object") walk(child, style);
    }
  };
  walk(ast.program, false);
  return edits;
};

export const scaleScript = (code) => {
  // (An OpenLayers style is drawn on a canvas, which has no rem.)
  if (/from "ol\/style/.test(code)) return code;
  if (!/[\d.](px|rem)\b|(?:width|height|padding|margin|gap|radius|top|left|right|bottom|fontsize|inset)\w*\s*:/i.test(code)) return code;
  const edits = editsIn(code).sort((a, b) => b[0] - a[0]);
  let out = code;
  let last = Infinity;
  for (const [start, end, text] of edits) {
    if (end > last) throw new Error("interface-size: two changes to one place");
    out = out.slice(0, start) + text + out.slice(end);
    last = start;
  }
  return out;
};

export const scaleSheet = (css) => {
  const root = require("postcss").parse(css);
  root.walkDecls((decl) => {
    if (KEPT_RULES.test(decl.parent?.selector || "")) return;
    decl.value = valueFor(decl.prop.toLowerCase(), decl.value); });
  return root.toString();
};

// Whether a file of the game is one this reads.
export const isScaledFile = (id) => {
  const file = id.split("?")[0].replace(/\\/g, "/");
  return /\/src\/.*\.(css|jsx?)$/.test(file) && !/\/node_modules\/|\.test\.js$/.test(file) && !/[?&](raw|url|worker)\b/.test(id);
};

export const interfaceSizePlugin = () => ({
  name: "oh-interface-size",
  enforce: "pre",
  transform(code, id) {
    if (!isScaledFile(id)) return null;
    const next = /\.css$/.test(id.split("?")[0]) ? scaleSheet(code) : scaleScript(code);
    return next === code ? null : { code: next, map: null };
  },
});
