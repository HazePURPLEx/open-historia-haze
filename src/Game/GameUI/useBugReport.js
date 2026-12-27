/*! Open Historia — the address behind Help › Report a Bug © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { useEffect, useState } from "react";
import { bugReportUrl, readBuild, screenOf } from "../../runtime/bugReport.js";
import { getMapSettingValue, MAP_SETTING_KEYS } from "../../runtime/mapSettings.js";
import { whereHeIs } from "./window/trail.js";

// `open`: the menu is up. The version is asked for then, and is there long before the button is reached; the link works without it.
export const useBugReport = ({ open, scenario, date, panel, drawer, space }) => {
  const [build, setBuild] = useState(null);
  useEffect(() => {
    if (!open) return undefined;
    let gone = false;
    void readBuild({ env: import.meta.env }).then((found) => { if (!gone) setBuild(found); });
    return () => { gone = true; };
  }, [open]);
  if (!open) return "";
  const screen = screenOf({ panel: panel || "", spot: whereHeIs().now, drawer, space, mapMode: getMapSettingValue(MAP_SETTING_KEYS.mapMode, "political") });
  return bugReportUrl({ ...build, agent: navigator.userAgent, scenario, date, screen });
};
