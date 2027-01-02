/*! Open Historia — the major updates' own banners © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Each major update's banners may have a look of their own (notes.js says how
// one is added). A theme is named here with two things:
//
//   Page     its banners, given { banner, update }: loaded only when one of
//            them is shown (the notice draws the way between pages)
//   chrome   how that way between them is dressed (UpdateNotice.jsx reads it
//            at once): { button, arrow, dot: { on, off, radius }, skip }, each
//            a style laid over the plain one; or (banner) => that, for a theme
//            that dresses each banner in its own palette (chronicleChrome.js). "everything to do with it should
//            be themed" (the owner, 2026-10-15): nothing of a theme's notice is
//            the game's own blue.
//
// A banner naming a theme that is not here is shown in the decorated default
// (UpdateNotice.jsx DefaultBanner), its way between pages in its palette.

import { BORN_CHROME } from "./bornWithChrome.js";
import { lazy } from "react";

import { AI_OVERHAUL_CHROME } from "./aiOverhaulChrome.js";
import { AIR_RAID_CHROME } from "./airRaidChrome.js";
import { ARSENAL_CHROME } from "./arsenalChrome.js";
import { BACK_CHANNELS_CHROME } from "./backChannelsChrome.js";
import { CONTACT_SHEET_CHROME } from "./contactSheetChrome.js";
import { CHRONICLE_CHROME } from "./chronicleChrome.js";
import { DIPLOMATIC_ATLAS_CHROME } from "./diplomaticAtlasChrome.js";
import { ESPIONAGE_2_CHROME } from "./espionage2Chrome.js";
import { MUSIC_CHROME } from "./musicChrome.js";
import { CANDLELIGHT_CHROME } from "./candlelightChrome.js";
import { NIGHT_TRACK_CHROME } from "./nightTrackChrome.js";
import { TILL_ROLL_CHROME } from "./tillRollChrome.js";
import { DOUBLE_LIFE_CHROME } from "./doubleLifeChrome.js";
import { ENGINE_ROOM_CHROME } from "./engineRoomChrome.js";
import { AFTER_HOURS_CHROME } from "./afterHoursChrome.js";
import { OAK_CHROME } from "./familyOakChrome.js";
import { STRING_CHROME } from "./redStringChrome.js";
import { HOMES_CHROME } from "./homesChrome.js";
import { MOSAIC_CHROME } from "./mosaicChrome.js";
import { WONDERS_CHROME } from "./wondersChrome.js";
import { YOUR_SHIP_CHROME } from "./yourShipChrome.js";
import { RIVAL_FLAGS_CHROME } from "./rivalFlagsChrome.js";
import { THE_CREW_CHROME } from "./theCrewChrome.js";
import { HER_TURN_CHROME } from "./herTurnChrome.js";
import { THE_NIGHT_CHROME } from "./theNightChrome.js";
import { ROUTINES_CHROME } from "./routinesChrome.js";
import { WEEK_PLANNER_CHROME } from "./weekPlannerChrome.js";
import { VENTURES_CHROME } from "./venturesChrome.js";
import { DIVISION_CHROME } from "./divisionChrome.js";
import { LIFE_ON_MAP_CHROME } from "./lifeOnMapChrome.js";
import { PHONE_CHROME } from "./phoneChrome.js";
import { DOSSIER_CHROME } from "./dossierChrome.js";
import { SHADOW_LEDGER_CHROME } from "./shadowLedgerChrome.js";
import { ORBIT_CHROME } from "./orbitChrome.js";
import { MAP_EDITOR_V2_CHROME } from "./mapEditorV2Chrome.js";
import { CAMPAIGN_RECORDS_CHROME } from "./campaignRecordsChrome.js";
import { PROJECTS_CHROME } from "./projectsChrome.js";
import { ROSTRA_CHROME } from "./rostraChrome.js";
import { SEASONS_CHROME } from "./seasonsChrome.js";
import { SHARED_WORLDS_CHROME } from "./sharedWorldsChrome.js";
import { SWARMS_CHROME } from "./swarmsChrome.js";
import { THEMES_CHROME } from "./themesChrome.js";
import { PATH_CHROME } from "./pathOrdersChrome.js";
import { ONE_LOOK_CHROME } from "./oneLookChrome.js";
import { ONE_MAP_CHROME } from "./oneMapChrome.js";
import { ARCHITECTS_WEB_CHROME } from "./architectsWebChrome.js";
import { CLEAR_VIEW_CHROME } from "./clearViewChrome.js";
import { LIVING_MAP_CHROME } from "./livingMapChrome.js";
import { CITY_FROM_ABOVE_CHROME } from "./cityFromAboveChrome.js";
import { HIGH_STREET_CHROME } from "./highStreetChrome.js";
import { ONE_SCREEN_CHROME } from "./oneScreenChrome.js";
import { STAR_LANES_CHROME } from "./starLanesChrome.js";
import { SIX_WEAPONS_CHROME } from "./sixWeaponsChrome.js";
import { HARD_POINTS_CHROME } from "./hardPointsChrome.js";
import { SPACE_AGE_CHROME } from "./spaceAgeChrome.js";
import { BATTLE_LINES_CHROME } from "./battleLinesChrome.js";
import { SPACE_BATTLE_CHROME } from "./spaceBattleChrome.js";
import { THE_LISS_CHROME } from "./theLissChrome.js";
import { THE_NET_CHROME } from "./theNetChrome.js";
import { THE_STREETS_CHROME } from "./theStreetsChrome.js";
import { WALL_CHART_CHROME } from "./wallChartChrome.js";
import { THREE_SIDES_CHROME } from "./threeSidesChrome.js";
import { worldsChrome } from "./threeWorldsChrome.js";
import { WARS_AND_FRONTS_2_CHROME } from "./warsAndFronts2Chrome.js";

const LIVING_ATLAS_CHROME = { ...DIPLOMATIC_ATLAS_CHROME, button: { ...DIPLOMATIC_ATLAS_CHROME.button, background: "#f2c14e", borderColor: "#f2c14e" } };
const THE_MAP_CHROME = { button: { background: "#ffc04a", border: "1px solid #ffc04a", borderRadius: "999px", color: "#12171c" }, arrow: { background: "#1a2128", border: "1px solid #4d5963", borderRadius: "999px", color: "#f3f1ea" }, dot: { on: "#ffc04a", off: "#4d5963", radius: "999px" }, skip: { color: "#b3bac0" } };

const PLANETS_CHROME = { button: { background: "#d6a54b", border: "1px solid #d6a54b", borderRadius: "999px", color: "#14100a" }, arrow: { background: "#171b20", border: "1px solid #59606a", borderRadius: "999px", color: "#f4f1ea" }, dot: { on: "#d6a54b", off: "#59606a", radius: "999px" }, skip: { color: "#bfc5cb" } };

export const THEMES = Object.freeze({
  livingMap: { Page: lazy(() => import("./LivingMap.jsx")), chrome: LIVING_MAP_CHROME },
  starLanes: { Page: lazy(() => import("./StarLanes.jsx")), chrome: STAR_LANES_CHROME },
  highStreet: { Page: lazy(() => import("./HighStreet.jsx")), chrome: HIGH_STREET_CHROME },
  cityFromAbove: { Page: lazy(() => import("./CityFromAbove.jsx")), chrome: CITY_FROM_ABOVE_CHROME },
  oneScreen: { Page: lazy(() => import("./OneScreen.jsx")), chrome: ONE_SCREEN_CHROME },
  clearView: { Page: lazy(() => import("./ClearView.jsx")), chrome: CLEAR_VIEW_CHROME },
  battleLines: { Page: lazy(() => import("./BattleLines.jsx")), chrome: BATTLE_LINES_CHROME },
  spaceBattle: { Page: lazy(() => import("./SpaceBattle.jsx")), chrome: SPACE_BATTLE_CHROME },
  hardPoints: { Page: lazy(() => import("./HardPoints.jsx")), chrome: HARD_POINTS_CHROME },
  sixWeapons: { Page: lazy(() => import("./SixWeapons.jsx")), chrome: SIX_WEAPONS_CHROME },
  spaceAge: { Page: lazy(() => import("./SpaceAge.jsx")), chrome: SPACE_AGE_CHROME },
  theLiss: { Page: lazy(() => import("./TheLiss.jsx")), chrome: THE_LISS_CHROME },
  theNet: { Page: lazy(() => import("./TheNet.jsx")), chrome: THE_NET_CHROME },
  planets: { Page: lazy(() => import("./Planets.jsx")), chrome: PLANETS_CHROME },
  riseToPower: { Page: lazy(() => import("./RiseToPower.jsx")), chrome: THE_MAP_CHROME },
  theMap: { Page: lazy(() => import("./TheMap.jsx")), chrome: THE_MAP_CHROME },
  livingAtlas: { Page: lazy(() => import("./LivingAtlas.jsx")), chrome: LIVING_ATLAS_CHROME },
  theNight: { Page: lazy(() => import("./TheNight.jsx")), chrome: THE_NIGHT_CHROME },
  herTurn: { Page: lazy(() => import("./HerTurn.jsx")), chrome: HER_TURN_CHROME },
  contactSheet: { Page: lazy(() => import("./ContactSheet.jsx")), chrome: CONTACT_SHEET_CHROME },
  pathOrders: { Page: lazy(() => import("./PathOrders.jsx")), chrome: PATH_CHROME },
  architectsWeb: { Page: lazy(() => import("./ArchitectsWeb.jsx")), chrome: ARCHITECTS_WEB_CHROME },
  oneMap: { Page: lazy(() => import("./OneMap.jsx")), chrome: ONE_MAP_CHROME },
  oneLook: { Page: lazy(() => import("./OneLook.jsx")), chrome: ONE_LOOK_CHROME },
  wallChart: { Page: lazy(() => import("./WallChart.jsx")), chrome: WALL_CHART_CHROME },
  theStreets: { Page: lazy(() => import("./TheStreets.jsx")), chrome: THE_STREETS_CHROME },
  threeWorlds: { Page: lazy(() => import("./ThreeWorlds.jsx")), chrome: worldsChrome },
  threeSides: { Page: lazy(() => import("./ThreeSides.jsx")), chrome: THREE_SIDES_CHROME },
  engineRoom: { Page: lazy(() => import("./EngineRoom.jsx")), chrome: ENGINE_ROOM_CHROME },
  afterHours: { Page: lazy(() => import("./AfterHours.jsx")), chrome: AFTER_HOURS_CHROME },
  wonders: { Page: lazy(() => import("./Wonders.jsx")), chrome: WONDERS_CHROME },
  yourShip: { Page: lazy(() => import("./YourShip.jsx")), chrome: YOUR_SHIP_CHROME },
  rivalFlags: { Page: lazy(() => import("./RivalFlags.jsx")), chrome: RIVAL_FLAGS_CHROME },
  theCrew: { Page: lazy(() => import("./TheCrew.jsx")), chrome: THE_CREW_CHROME },
  bornWith: { Page: lazy(() => import("./BornWith.jsx")), chrome: BORN_CHROME },
  mosaic: { Page: lazy(() => import("./Mosaic.jsx")), chrome: MOSAIC_CHROME },
  redString: { Page: lazy(() => import("./RedString.jsx")), chrome: STRING_CHROME },
  familyOak: { Page: lazy(() => import("./FamilyOak.jsx")), chrome: OAK_CHROME },
  homes: { Page: lazy(() => import("./Homes.jsx")), chrome: HOMES_CHROME },
  doubleLife: { Page: lazy(() => import("./DoubleLife.jsx")), chrome: DOUBLE_LIFE_CHROME },
  tillRoll: { Page: lazy(() => import("./TillRoll.jsx")), chrome: TILL_ROLL_CHROME },
  nightTrack: { Page: lazy(() => import("./NightTrack.jsx")), chrome: NIGHT_TRACK_CHROME },
  orbit: { Page: lazy(() => import("./Orbit.jsx")), chrome: ORBIT_CHROME },
  arsenal: { Page: lazy(() => import("./Arsenal.jsx")), chrome: ARSENAL_CHROME },
  mapEditorV2: { Page: lazy(() => import("./MapEditorV2.jsx")), chrome: MAP_EDITOR_V2_CHROME },
  campaignRecords: { Page: lazy(() => import("./CampaignRecords.jsx")), chrome: CAMPAIGN_RECORDS_CHROME },
  backChannels: { Page: lazy(() => import("./BackChannels.jsx")), chrome: BACK_CHANNELS_CHROME },
  sharedWorlds: { Page: lazy(() => import("./SharedWorlds.jsx")), chrome: SHARED_WORLDS_CHROME },
  diplomaticAtlas: { Page: lazy(() => import("./DiplomaticAtlas.jsx")), chrome: DIPLOMATIC_ATLAS_CHROME },
  projects: { Page: lazy(() => import("./Projects.jsx")), chrome: PROJECTS_CHROME },
  aiOverhaul: { Page: lazy(() => import("./AiOverhaul.jsx")), chrome: AI_OVERHAUL_CHROME },
  themes: { Page: lazy(() => import("./Themes.jsx")), chrome: THEMES_CHROME },
  rostra: { Page: lazy(() => import("./Rostra.jsx")), chrome: ROSTRA_CHROME },
  airRaid: { Page: lazy(() => import("./AirRaid.jsx")), chrome: AIR_RAID_CHROME },
  espionage2: { Page: lazy(() => import("./Espionage2.jsx")), chrome: ESPIONAGE_2_CHROME },
  swarms: { Page: lazy(() => import("./Swarms.jsx")), chrome: SWARMS_CHROME },
  warsAndFronts2: { Page: lazy(() => import("./WarsAndFronts2.jsx")), chrome: WARS_AND_FRONTS_2_CHROME },
  seasonsAndWeather: { Page: lazy(() => import("./SeasonsAndWeather.jsx")), chrome: SEASONS_CHROME },
  music: { Page: lazy(() => import("./Music.jsx")), chrome: MUSIC_CHROME },
  candlelight: { Page: lazy(() => import("./Candlelight.jsx")), chrome: CANDLELIGHT_CHROME },
  routines: { Page: lazy(() => import("./Routines.jsx")), chrome: ROUTINES_CHROME },
  weekPlanner: { Page: lazy(() => import("./WeekPlanner.jsx")), chrome: WEEK_PLANNER_CHROME },
  ventures: { Page: lazy(() => import("./Ventures.jsx")), chrome: VENTURES_CHROME },
  division: { Page: lazy(() => import("./Division.jsx")), chrome: DIVISION_CHROME },
  lifeOnMap: { Page: lazy(() => import("./LifeOnMap.jsx")), chrome: LIFE_ON_MAP_CHROME },
  phone: { Page: lazy(() => import("./Phone.jsx")), chrome: PHONE_CHROME },
  dossier: { Page: lazy(() => import("./Dossier.jsx")), chrome: DOSSIER_CHROME },
  shadowLedger: { Page: lazy(() => import("./ShadowLedger.jsx")), chrome: SHADOW_LEDGER_CHROME },
  chronicle: { Page: lazy(() => import("./Chronicle.jsx")), chrome: CHRONICLE_CHROME },
});
