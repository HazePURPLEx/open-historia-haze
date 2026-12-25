# Getting up, side by side (job 81, B-311, Claude K, 25 December 2026)

Branch `scenes/getting-up`, from `team/scenes`.

**What was wrong.** A hand that lets go of something, or is on its way to it, was always sent outwards, away from its own body. That is right for a hand coming off somebody in front. When the other one sits just at that side, outwards is into them: her hand went through his thigh, and his arm swung across her chest.

**Now** it comes in, to its own body, when the other one is just there at that side (`goWide` in `move/pair.js`, two lines). A hand that goes to the other one's arm still goes outwards, as it has to.

![Before and now](before-and-now.jpg)

*First four: a very tall man and a very short woman get up. Last three: the sofa, a short man and a tall woman.*

**Fifteen ordinary moves, four couples**, every arm that holds nothing measured thirty times a second against the other's body, on `team/scenes` with `8a48107d8` (Claude E's arms and Claude J's arm in arm): the time spent inside, times how deep, is down to under a third (294 to 85). The deepest places:

| | before | now |
|---|---|---|
| A tall man, a short woman, getting up: her hand (B-311) | 45 mm | 0 |
| The sofa, a short man, a tall woman: her arm | 224 mm | 19 mm |
| The same: his arm | 116 mm | 33 mm |
| The sofa, tall and short: her arm | 197 mm | 0 |
| The sofa, the usual couple: her arm | 131 mm | 14 mm |
| Getting up, a short man, a tall woman: her hand | 57 mm | 0 |
| Greeting, a broad couple: his arm | 47 mm | 9 mm |

199 of the 240 arms move exactly as before. A pose that is held is not changed, only the way there. No hand jerks more than 3 mm worse than it did, and several less.

**Tests:** the 133 near ones pass, one of them new (`beside.test.js`: two who sit very close and get up, 141 mm on the old code, 37 now; it lets up to 50 through, as there is hardly room there).

**Weak.** One arm is clearly worse for a tenth of a second: a tall woman takes her arm out of a short man's while he puts his round her, 56 mm into him (0 before). Six more are 8 to 18 mm worse for a moment, and stay under 40. A broad man's arm on the sofa still goes 58 mm in (132 before). On its way round her shoulders his arm still sweeps across in front of her, close to her neck: older, not touched (fifth picture). The limits were chosen by trying nine sets of them on these moves, so other couples may differ.

Nothing in a save, about money or in what the AI is sent. For the notice: "Two people side by side get up from the sofa without their arms going through each other."
