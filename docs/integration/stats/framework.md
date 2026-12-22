# How a country works: the framework for economy, country and war

**22 December 2026 · Claude A · `plan/stats`. A proposal: nothing is built.** The owner asked for it (20:21). The map and a simulator are in
`framework.html` (open it in a browser). What the game does today is in `review.md`. The plans for politics, war, people and robots join here.

## Six stats a country, 0 to 100
Economy, Living standards, Support, Stability, Influence, Military. One record of each, read by every system. The detailed figures stay beneath.

## Rules
1. **Each stat has a home.** Each month a stat moves a quarter of the way to its home plus what its feeders and pushes add. The sum is
   `month()` in `model.mjs`; 20,000 random countries all settled. **The weights are first guesses.**
2. **Four sizes, the same words everywhere:** small 1, medium 3, large 6, huge 12. In a vote: 0.5, 1, 2, 4 points. The AI picks the word.
3. **Under 25, a crisis,** settled by the game, not again for six months.
4. **An Action happens exactly as written,** and becomes that stat's new home.
5. **No penalty on the player.** A crisis never touches his money, companies or people unless he writes it.
6. **Every move is recorded** with its cause and date, so a tap can say why.

## A time skip
His Actions; the sums, month by month; crossings and votes that fall due, settled as facts; the AI writes round those facts; each event's size is
added on. Sent: about 150 characters a country, 8 countries at most, so up to 1,200 more in a one-person skip. **Needs the owner's yes.**

## Who gives what to whom
A system changes only what is in its last column.

| System | Plan | Reads | Gives back |
|---|---|---|---|
| Economy | Claude A | Stability, influence, trade, projects, his companies | Economy, living standards, budget |
| Politics | Claude B | Support, stability, his grip, who is winning a war | Who governs, who decides on war and peace, laws, pushes on support and stability |
| War | Claude C | Military, budget, allies, supplies | Who is at war, who is winning, land taken, weariness, blockades, pushes on economy and military |
| The world | Claude A | Influence, treaties kept or broken | Trade, allies |
| The player | | All of it | Companies, money, grip, Actions |

## Order
1. The six stats. 2. What people want. 3. Politics steps 1 and 2. 4. War. 5. Taking countries over, then trade in full. Robots at any point.

## For the owner
Which game first (my pick: one-person); may a country fall by itself (yes); which countries (big powers and those he is involved in); the extra
1,200 characters; how strong the links should be.

## Every line
| From | To | Today | Rule |
|---|---|---|---|
| companies | economy | new | A company of yours lifts the country it trades in, by how big it is there. |
| money | projects | new | You can pay for a country's project yourself, and it gets built sooner. |
| grip | government | new | Your grip (Claude B's plan) decides whether they listen, and at 100 it's your government. |
| economy | jobs | new | A growing economy makes jobs. A shrinking one loses them, and prices bite. |
| jobs | living | new | Work and prices are most of what people feel day to day. |
| economy | budget | half there | GDP sets what there is to spend. Today overspending never adds to the debt; it would. |
| budget | projects | works in country games | Projects are paid for from the budget. Heavy debt leaves less. |
| projects | economy | works in country games | A finished project raises what it was built to raise. |
| budget | government | new | Money in the bank is what a government can promise with. |
| living | support | new | People who live well back whoever is in charge. People who don't, stop. |
| support | votes | half there | Support is where every vote starts. What you do for a side is added on top. |
| votes | government | half there | Whoever wins runs the country. Today the AI has to remember to record it. |
| government | laws | half there | The government brings laws. Today a law is written down but moves no number. |
| laws | support | new | A law pleases people or angers them, and changes the stat it's about. |
| support | stability | new | A government nobody backs can't keep a country calm. |
| stability | economy | new | Nobody invests where it isn't safe. Today it only slows projects. |
| support | crisis | new | Support or stability under 25 sets one off: strikes, a snap election, a coup. |
| crisis | votes | new | A crisis can bring an election or a change at the top early. |
| stability | influence | new | Steady countries get listened to. |
| influence | trade | new | Influence wins trade deals. |
| trade | economy | new | Trade feeds the economy, and losing a big partner hurts it. |
| influence | allies | new | Influence brings allies, and broken promises lose them. |
| government | military | half there | The government pays for the forces. Today debt and overspending already weaken an army. |
| military | war | works in country games | Size, quality and technology decide the fighting. |
| military | supplies | works in country games | Forces use up supplies. A growing economy refills them. |
| supplies | war | works in country games | An army that runs short stops winning. |
| allies | war | works in country games | Allies can be called in. |
| war | weariness | works in country games | Every month of war tires people out. |
| weariness | support | half there | Tired people turn on the government. Today this is a pressure in the background. |
| war | blockade | works in country games | Wars bring blockades and bombing. |
| blockade | trade | half there | Both cut GDP today. They would cut trade as well. |
| war | land | works in country games | Fronts move, and land changes hands. |
| land | peace | works in country games | What's held at the end shapes the peace. |
