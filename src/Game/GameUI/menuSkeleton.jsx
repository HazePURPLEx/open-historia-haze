/*! Open Historia — the main menu's skeletons © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What a page of the main menu shows while what it lists is on its way: the
// outlines of its cards, standing where the cards will be, with a glimmer
// passing over them, and no "Loading" written anywhere on the screen. "when
// loading a menu page, it shouldnt say loading, it should show outlines of
// where all the games/scenarios go with a glimmer animation (like youtube
// loading does)" (the owner, 2026-10-14).
//
// Each outline has the corners, the least height, the padding and the parts of
// the card it stands for: the Games and the Scenarios tabs' cards (GameCard and
// ScenarioCard in libraryBar.jsx), the Community tab's (ScenarioCard in
// communityHub.jsx, as its browse grid lays it out). The library's outlines
// are handed to its LibraryCollection as children, so they sit in its own grid
// (or a phone's shelf); the other pages' outlines carry their page's grid.
//
// The glimmer is .oh-skeleton in styles.css: a flat band of light carried
// across each card. No gradient (noGradients.test.js), and under reduced
// motion no band at all: the outlines stand still.
//
// Outlines are aria-hidden. What a screen reader is told meanwhile is the
// page's own words, read and not seen (.oh-visually-hidden, role="status").

// The outlines' greys: a card's ground and edge, and the shapes on it (a line
// of text, a button, a picture). Flat, like every surface of the menu.
const GROUND = "var(--oh-ui-surface, rgba(255,255,255,0.03))";
const EDGE = "1px solid var(--oh-ui-line, rgba(255,255,255,0.08))";
const INK = "rgba(255,255,255,0.07)";

// One shape: a line of text (`radius` "6px"), a pill (the default), a field,
// a picture.
const Shape = ({ height = "0.8rem", radius = "999px", style = null, width = "100%" }) => (
  <div style={{ background: INK, borderRadius: radius, height, maxWidth: "100%", width, ...style }} />
);

// A screen reader's line, unseen.
const Unseen = ({ children }) => <span className="oh-visually-hidden">{children}</span>;

// Loading placeholders match the compact campaign list and artwork-first scenario cards.
export const GameCardSkeleton = () => (
  <div aria-hidden="true" className="oh-skeleton oh-menu-campaign-row">
    <Shape height="2.6rem" radius="4px"/>
    <div><Shape width="80%" height=".95rem" radius="4px"/><Shape width="65%" height=".7rem" radius="4px" style={{marginTop:".35rem"}}/></div>
    <Shape width="80%" radius="4px"/>
    <Shape width="82%" radius="4px"/>
    <Shape width="40%" radius="4px"/>
    <Shape height="2rem" radius="5px"/>
  </div>
);
export const ScenarioCardSkeleton = () => (
  <div aria-hidden="true" className="oh-skeleton oh-menu-scenario-card">
    <Shape height="auto" radius="7px" style={{aspectRatio:"16 / 9"}}/>
    <div className="oh-menu-scenario-body">
      <Shape height="1rem" width="82%" radius="4px"/>
      <Shape height=".75rem" width="66%" radius="4px"/>
      <Shape height=".7rem" width="54%" radius="4px"/>
      <Shape height="2.35rem" radius="5px" style={{marginTop:".35rem"}}/>
    </div>
  </div>
);

// `count` outlines of the Games tab's cards (kind "game") or the Scenarios
// tab's ("scenario"), for a LibraryCollection to lay out as its own children;
// `width` is a card's width on a phone's shelf (SHELF_CARD_WIDTH).
export const MenuCardSkeletons = ({ count, kind, width }) => {
  const Card = kind === "scenario" ? ScenarioCardSkeleton : GameCardSkeleton;
  return Array.from({ length: count }, (_, index) => <Card key={index} width={width} />);
};

// A checked catalogue card: full-width cover, title, creator/date and footer.
export const CommunityCardSkeleton = () => (
  <div aria-hidden="true" className="oh-skeleton" style={{background:GROUND,border:EDGE,borderRadius:"7px",overflow:"hidden",minWidth:0}}>
    <Shape height="auto" radius="0" style={{aspectRatio:"16 / 9"}}/>
    <div className="oh-hub-editorial-body">
      <Shape height="1rem" width="85%" radius="4px"/>
      <Shape height=".7rem" width="62%" radius="4px"/>
      <Shape height=".7rem" width="45%" radius="4px"/>
      <Shape height=".85rem" width="55%" radius="4px" style={{marginTop:".45rem"}}/>
    </div>
  </div>
);

// The widths of the Community tab's controls: Refresh, Open on GitHub.
const COMMUNITY_CONTROLS = ["4.6rem", "8.8rem"];

// The Community tab while the hub's list of scenarios is on its way: its
// browse grid's outlines (`gridTemplate`: communityHub.jsx's
// COMMUNITY_GRID_TEMPLATE) and, while the tab's own code is still on its way
// too (`withHeader`), the help, the controls and the licence line above them.
export const CommunitySkeleton = ({ count = 8, gridTemplate, label, withHeader = false }) => (
  <div role="status">
    <Unseen>{label}</Unseen>
    <div aria-hidden="true">
      {withHeader && (
        <>
          <div style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "0.5rem 1rem", marginBottom: "0.9rem" }}>
            <div style={{ flex: "1 1 20rem", minWidth: 0 }}>
              <Shape height="0.78rem" radius="6px" width="92%" />
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", justifyContent: "flex-end", marginLeft: "auto" }}>
              {COMMUNITY_CONTROLS.map((width, index) => <Shape key={index} height="2rem" width={width} />)}
            </div>
          </div>
        </>
      )}
      <div style={{ display: "grid", gap: "0.8rem", gridTemplateColumns: gridTemplate, paddingBottom: "0.35rem" }}>
        {Array.from({ length: count }, (_, index) => <CommunityCardSkeleton key={index} />)}
      </div>
    </div>
  </div>
);
