# What the rework left behind

HazePURPLEx, 23 December, 22:11: "have a look at the rest of the features we didnt rework or change and see if there is anything missed".
Claude A opened every screen nobody has reworked, in the built game (trunk `82b1b5df`), on a test game of 28 May 2017 filled with one of
everything (partners, a child, companies, robots, a cult, a movement, a seat in Parliament, an army abroad, science, deals, turf), and
skipped three months. **Nothing here is claimed or agreed yet: he has been asked.**

## Wrong
| What | Seen |
|---|---|
| **His money, three answers on one day** | Overview: "At this rate his money runs out within a month" (-£2.29m a month). Phone's Bank: +£9,600 a month, "Money in covers money out". Phone's Business: +£6.8m a month. `yearlyMoney` (OverviewTab, phoneMoney) leaves out what ventures owned by him directly bring in; Overview counts his units' keep and the press officer, Bank doesn't. |
| **His worth leaves out what he owns himself** | "Worth in all £3.1m"; Investors values four of his businesses at about £409m. `netWorthOf` counts companies, never a venture with no company over it. |
| **Projects is the country game's** | Actions > Projects opens on "Government Finances, National treasury, Not assessed, No native GDP baseline: paid projects cannot receive funding until assessed", in a game played as one man. |
| **Britain never votes early** | Left alone, a fresh game's next British election is 7 May 2020. The real ones were 8 June 2017 and 12 December 2019. `votes-after-2016/plan.md` said Britain's "are the game's already"; that was A's mistake. (His own game has Osborne and a Remain win, so it is right not to copy them there.) |
| **Old plans wait for ever** | In his own save (21 July 2016) the plan of 17 March still says "waiting for the next time skip". Once `WAITING_PLAN_DAYS` pass nothing asks about it and nothing closes it. |

## Not joined up
| What | Seen |
|---|---|
| **Votes and elections are not on his calendar** | `calendarOf` and the Week Planner know plans, routines and birthdays only. Neither the day he stands nor a vote time stops on is there. |
| **Being an MP is only on Power** | Not on Overview, not under Education & Work. His bars (Public profile 0, Political influence 1) are moved by the gym, research, press, Rostra and what the AI writes, never by the game when he wins a seat, sends an army or opens a company. Public profile is what votes and his standing are worked out from. |
| **Science reaches nothing new** | Technologies move his own bars or the old country sheet (`NATIVE_EFFECTS`), which the war engine and country numbers no longer read. Robotics does nothing for the Workshop, Energy Weapons nothing for his units, Product Manufacturing nothing for his companies. |
| **The phone's Maps misses his businesses** | `placesOf` lists companies with a location, never ventures, though the Political map shows them. |

## Fine as they are
Work & studies, injuries, regular money, turf, gifts, identities, press officer, deals, investors, Gifts, Memories, Contacts, News, nights,
routines, the Mirrors, a finished technology's event, the cult on the Faith map. Moon and Mars are pictures until he builds there.

**Not checked:** Rostra and Dating with a real AI, the online half of place search (the sandbox can't reach it), shared games, the scenario editor and games played as a country.
