/*! Open Historia — our own community, where the Community page's scenarios come from © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */

// "link the community to ours rather then Open historia" (HazePURPLEx, 2026-12-27). The Community page lists the
// scenarios of this game's own repository, and no longer the original game's hub (server/hubProvenance.js HUB_OWNER).
// That hub is still where the editor's pickers find shared flags, basemaps, detailed maps and music.
//
// The list is community/index.json, in the form of the hub's own index (src/runtime/hubFiles.js normalizeHubIndex).
// scripts/community/build-index.mjs writes it out of the scenario files; community/README.md says when to run it.
// A leaf module: the stores and the page both read it.

const REPO = "HazePURPLEx/open-historia-haze"; // i18n-ignore: our repository.
const BRANCH = "try/editor"; // i18n-ignore: the branch the list and its files are read from.

export const COMMUNITY_RAW_URL = `https://raw.githubusercontent.com/${REPO}`;
export const COMMUNITY_BRANCH_URL = `${COMMUNITY_RAW_URL}/${BRANCH}`;
export const COMMUNITY_INDEX_URL = `${COMMUNITY_BRANCH_URL}/community/index.json`;
// The page a player is sent to from the Community page.
export const COMMUNITY_URL = `https://github.com/${REPO}/tree/${BRANCH}/community`;

// Whether players can post, like and comment there. They can't: the repository takes no issues, which is what a post
// is, and nothing checks a stranger's file. Until it does, no button leads to a page that isn't there.
export const COMMUNITY_TAKES_POSTS = false;

// Our posts are numbered from here, far above the original hub's, so that a scenario downloaded from one of its posts
// is never taken for a copy of ours, and an import of ours is never counted for one of theirs.
export const FIRST_COMMUNITY_POST = 1000001;
export const isCommunityPost = (postId) => Number.isSafeInteger(Number(postId)) && Number(postId) >= FIRST_COMMUNITY_POST;

// A file of ours, by its address: a scenario as one commit has it, so that a new version has a new address, or a
// picture beside the list. "" for any other address.
const SCENARIO_FILE = new RegExp(`^${COMMUNITY_RAW_URL.replaceAll(".", "\\.")}/[0-9a-f]{40}/scenarios/[A-Za-z0-9][A-Za-z0-9._-]*\\.zip$`);
const PICTURE_FILE = new RegExp(`^${COMMUNITY_BRANCH_URL.replaceAll(".", "\\.")}/community/[A-Za-z0-9][A-Za-z0-9._-]*\\.(?:png|jpg|webp)$`);
export const communityFileUrl = (value) => {
  const url = String(value ?? "").trim();
  return url.length <= 600 && (SCENARIO_FILE.test(url) || PICTURE_FILE.test(url)) ? url : "";
};
