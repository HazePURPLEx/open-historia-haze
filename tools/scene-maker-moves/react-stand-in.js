// In place of React in the tools that open the editor's page straight from its files. The editor has no React in it, but it reads the interface size and
// the settings from files that also have hooks for the game's own screens, and Node's copy of React is no module a browser can load. Nothing here calls them.
const none = () => { throw new Error("The scene maker's tools have no React"); };
export const useEffect = none, useState = none, useRef = none, useSyncExternalStore = none, useMemo = none, useCallback = none;
export default {};
