# Where the six places start

**22 December 2026 · Claude A.** For step 3 of [THE-PLAN.md](../THE-PLAN.md). The figures and rules are [places.mjs](places.mjs); `node docs/integration/stats/try-places.mjs` prints all of this.
**Every place comes out exactly on the 6.6 scenario's own Support and Stability,** so an old save starts where it stood.

## The starting scores, 1 January 2016
| | growth | jobs | prices | money | pay | services | safety | leader | trust | order | unity | loyalty | trade | friends | name |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **United Kingdom** | 55 | 68 | 91 | 55 | 58 | 73 | 80 | 38 | 52 | 80 | 68 | 92 | 70 | 80 | 76 |
| **France** | 47 | 38 | 90 | 56 | 59 | 70 | 79 | 37 | 48 | 75 | 58 | 75 | 70 | 80 | 72 |
| **Germany** | 51 | 72 | 91 | 74 | 63 | 73 | 80 | 52 | 62 | 86 | 80 | 89 | 85 | 80 | 73 |
| **United States** | 58 | 68 | 91 | 53 | 68 | 71 | 61 | 42 | 53 | 73 | 68 | 85 | 80 | 85 | 78 |
| **China** | 88 | 76 | 97 | 67 | 28 | 51 | 82 | 90 | 73 | 79 | 96 | 98 | 88 | 45 | 45 |
| **Russia** | 20 | 66 | 46 | 65 | 44 | 57 | 36 | 88 | 69 | 62 | 78 | 89 | 45 | 35 | 47 |
| **Saudi Arabia** | 69 | 32 | 98 | 28 | 67 | 55 | 79 | 72 | 66 | 73 | 80 | 89 | 62 | 60 | 40 |

Britain, for one: 5.4% out of work is 68, growth of 2.2% is 55. **Brussels has no stats of its own:** it shows its members'.

## The real figures, 2015
| | Growth % | Out of work % | Prices % | Budget, % of GDP | Debt, % of GDP | Income a head | Life | School, years | Killed, per 100,000 | Corruption index | Peace index | Soft power |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| United Kingdom | 2.2 | 5.4 | 0.1 | -4.4 | 89 | 37,931 | 80.8 | 13.3 | 1.20 | 81 | 1.830 | 75.97 |
| France | 1.0 | 10.4 | 0.0 | -3.5 | 95.6 | 38,085 | 82.4 | 11.6 | 1.35 | 70 | 1.829 | 72.14 |
| Germany | 1.5 | 4.6 | 0.2 | 0.7 | 71.2 | 45,000 | 81.1 | 13.2 | 1.18 | 81 | 1.486 | 72.60 |
| United States | 2.6 | 5.3 | 0.1 | -3.5 | 105.2 | 53,245 | 79.2 | 13.2 | 5.35 | 76 | 2.154 | 77.96 |
| China | 6.9 | 4.05 | 1.4 | -2.8 | 46 | 13,345 | 76.0 | 7.6 | 0.62 | 37 | 2.288 | 45.04 |
| Russia | -2.8 | 5.6 | 12.9 | -3.4 | 9.1 | 23,286 | 70.3 | 12.0 | 10.82 | 29 | 3.079 | 46.58 |
| Saudi Arabia | 4.1 | 11.4 | 2.2 | -15.8 | 14.8 | 51,320 | 74.4 | 9.6 | 1.27 | 52 | 2.338 | *40* |

| What | From |
|---|---|
| Growth, prices | [BIS annual report 2017, table A1](https://www.bis.org/publ/arpdf/ar2017e7.pdf) (Russia's prices are its figure; the IMF's yearly average is 15.5) |
| Out of work: the four, and the budgets | [IMF, World Economic Outlook, April 2017, tables B1 to B9](https://imf.org/~/media/Files/Publications/WEO/2017/April/pdf/tblpartb.ashx) |
| Out of work: Russia, Saudi Arabia (**Saudi men only**) | [CIA World Factbook copy](https://hiperc.buffalostate.edu/courses/factbook/fields/print_2129.html) |
| Out of work: China (**registered, in cities only**) | [National Bureau of Statistics](https://www.chinaservicesinfo.com/s/201602/29/WS5f26c6b0498ed1e2f34082d7/job-market-2015.html) |
| Debt | [Factbook copy](https://hiperc.buffalostate.edu/courses/factbook/fields/2186.html); America from the [IMF Fiscal Monitor](https://www.imf.org/-/media/files/publications/fiscal-monitor/2017/october/pdf/fmstatapp.pdf.md); China **2016**, from the BIS report |
| Income (2011 PPP $), life, school | [UN Human Development Report 2016](https://www.nationsonline.org/oneworld/human_development.htm) |
| Killed | [UNODC, mostly 2016](https://wikipedia.com/wiki/File:20201023_UNODC_Intentional_homicides_by_country_-_highest_rates_and_most_populous_countries.png); Saudi Arabia [2017](https://www.indexmundi.com/facts/indicators/vc.ihr.psrc.p5/rankings) |
| Corruption index 2015 | [Transparency International](https://www.transparency.am/assets/documents/CPI2015_table_en.pdf) |
| Peace index 2016 (low is peaceful) | [Institute for Economics and Peace](https://www.snopes.com/uploads/2019/09/GPI-2016-Report_2.pdf) |
| Soft power 2016 | [Portland](https://portland-communications.com/pdf/The-Soft-Power-30-Report-2016.pdf). **Saudi Arabia's 40 is my guess:** it was not found in the report |

## The rules
One for each part, the same everywhere, in `RULES`. Out of work: 100 less six for each percent. Prices: five off for each percent away from 2. Money: 75, plus three for each percent of budget, less a quarter for each percent of debt over 60.
`trust` is a quarter the corruption index and three quarters the scenario's approval; `leader` is then whatever makes Support right. `order` is half the peace index and half the scenario's stability; `unity` and `loyalty` make Stability right.

**Judgement, not figures:** trade, friends abroad, and how far apart unity and the army stand (24 points in Britain, 2 in China). They are in `JUDGED`, to be argued with.

## What was already on its way
| Place | Trend | Why |
|---|---|---|
| Russia | Growth and prices recover | As 2016 went: growth -2.8 to -0.2, prices 12.9 to 5.4 |
| Saudi Arabia | Growth falls, money runs down | Growth 4.1 to 1.4; a budget 15.8% short, and 16.9% the next year |
| United States | Growth slows; trust slips | Growth 2.6 to 1.6; trust is judgement |
| China | Growth eases slowly | 6.9 to 6.7, and going on |
| Britain, France, Germany | Services, unity or trust slip slowly | Judgement |

**Left alone for three years,** six of the seven have no crisis. **Saudi Arabia runs short of money on day 332,** in November 2016. That is his opening: lend to it, or be there when it sells.

## Everywhere else: the light way
`lightStart({ support, stability })`: the two numbers every country has give all fifteen. Tried on 361 pairs: Support and Stability come out right every time.

## Two things this changed
1. **A crisis now needs a fall of 15, not 10** (`inCrisis`). Real starts are closer to 25 than my guesses were.
2. **For Claude C: losing a war should be a medium knock every other month, not every month.** From the real start, every month topples Britain's leader on day 125; every other month on day 208, the seven months the war plan means.

**Still open:** a country for each of the 48 listed firms, and how a game starts anywhere but London.
