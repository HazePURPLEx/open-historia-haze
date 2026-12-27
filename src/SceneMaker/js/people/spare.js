// What was fetched or made for somebody and may be wanted again (clothes, heads): what is worn stays, and of the rest only the last few. Somebody new at every press of "Surprise me" would fill the memory with it otherwise.
// The oldest is first in a Map, so whatever is asked for again goes to its end (`again`).

/** What stands under this name, now the last one used; undefined where there is nothing. */
export const again = (map, name) => { const v = map.get(name); if (v !== undefined) { map.delete(name); map.set(name, v); } return v; };
/** Lets go of the oldest, till no more than `most` are kept that aren't in use. `used(name, value)`: whether it is; `drop(value, name)`: gives back what it holds. */
export const spare = (map, most, used, drop) => { const idle = [...map].filter(([name, v]) => !used(name, v)); for (const [name, v] of idle.slice(0, Math.max(0, idle.length - most))) { map.delete(name); drop?.(v, name); } };
