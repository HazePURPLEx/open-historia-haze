/* eslint-disable no-undef */
// In the page, for the scripts here alone: `window.ohSpace` is the open map of space, or undefined while there is none. The game puts nothing on the
// window: it is found through React, as the map that the space screen holds (src/Game/Space/SpaceMap.jsx `zoom`).
export const FIND_MAP = `
if(!Object.getOwnPropertyDescriptor(window,"ohSpace")) Object.defineProperty(window,"ohSpace",{configurable:true,get(){
  for(const canvas of document.querySelectorAll("canvas")) for(let el=canvas;el;el=el.parentElement){ const key=Object.keys(el).find((k)=>k.startsWith("__reactFiber$")); if(!key) continue;
    for(let one=el[key];one;one=one.return) if(typeof one.type==="function") for(let hook=one.memoizedState;hook&&typeof hook==="object"&&"next" in hook;hook=hook.next){ const map=hook.memoizedState?.current; if(map&&typeof map.at==="function"&&typeof map.put==="function"&&typeof map.rise==="function") return map; }
    break; }
  return undefined; }});
`;
