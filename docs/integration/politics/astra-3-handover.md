# Astra 3 · Personal Politics

Work on politics-ui from 7529f7852209853f2a97de6052020fd14da8f90a. No earlier UI commits or review were present. Shared navigation, runtime and release files belong to Astra 1.

Acceptance path — “Ask Sarah whether she’d stand locally. If she agrees, help her apply without spending anything.” The trusted simulation should record Sarah’s response, deadlines and result once. My Network and Elections must update from the same save. A win belongs to Sarah. The player’s Fortune and powers stay unchanged.

Mount contract in progress · src/Game/GameUI/politics/PoliticsPage.jsx exports PoliticsPage with {page, openTab, view, playerId, fmt, onAsk}. Use POLITICS_TABS and POLITICS_GROUP from politics/model.js after Business only for a solo life. Supply view from politicsView(world, context, domesticView(world, context)) with the same trusted context as chat and the visible world. Render on every relevant change. onAsk closes the panel and calls askAdvisor with a question for editing only. No direct writes. See the final update for evidence and any changes.
