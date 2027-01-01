# New words for the AI, old and new

**What this is for:** in places the AI is still told that Fate is a strategy game about a country. These words tell it that the player lives one person's life. **The owner said yes to all of it on 1 January 2027, 16:28.** Nothing is built yet: row 3.31 of [SATURDAY.md](SATURDAY.md).

- **Used in:** every game where one plays a person. A scenario's own words stay where it has some; Rise to Power has its own in parts of the texts for talks, Actions and the summary, and for most of a skip.
- **Blocks or limits:** none new. Three old ones go: "the player should not be given too much power" in scenes, the scene held inside "the confines of their polity", and the order to add 50% to the player's own words.
- **Sent to the AI on top of today's:** for project plans and goals, the short passage "(His name) Is One Person, Not a Country" that most other requests carry already, and for project plans his money. The rest gets shorter.
- **Not touched:** the rules on adults, the scene screen's rules, the skip and the Advisor.
- **`${...}`** is where the game fills in a name, a date or a text. "Open Historia" becomes "Fate" only in what the AI reads; the credit and the licence stay in the game.

## For the builder
- Base: `try/editor` `8dfee8c20`. The old texts are in `src/Game/AI/defaultPrompts.json`; those of a project's rules, its means and its last line are in `src/Game/AI/gameplay.js` (`PROJECT_PLAN_RULES`, `projectMeansText`, `planProject`).
- Swap them only where `playerIsPerson` is true, the way `src/Game/AI/lifeAdvisor.js` does it for the Advisor.
- A scenario's own passages (`promptGuidance.js`) find their place by the old text. Put them in first, then swap what is left, or Rise to Power's own words for Actions, talks and the summary get lost.
- The passage "(His name) Is One Person, Not a Country" exists already (`playerGroupContext`). Project plans and goals don't get it today.
- Tried with a pretend AI by swapping the texts in a copy: project plans (without the new [His Means]), suggestions, goals, Rostra's first posts, posts of a place, a country's parties. Every name and date was filled in. Not tried: Actions, scenes, talks, texts, the summary, and any real AI.
- Words that aren't on this page need a new yes.

## 1. Plans for a project

Today it is told that it plans for a government, and nothing tells it that he is one person. It is also told that "nothing is paid" and to count in dollars, while the game does take the money from his own Fortune, in pounds. That part is a plain fault.

### Who it is

**Old**

> You are the planning staff of ${PLAYER_POLITY} in an alternate-history strategy game. Current date: ${ORIGIN_ROUND_DATE}. Language: ${language}. The government has named a project it wants to run. Plan it as it would really go in this world, this era and this country: how many days of work it takes at normal funding, what it costs a month, the checkpoints on the way, and what it does to the world when it is done. Treat the country's figures, the simulation rules, the world snapshot and the recent events as ground truth.

**New**

> You plan a project for ${PLAYER_POLITY}, one person, whose life the player lives. Current date: ${ORIGIN_ROUND_DATE}. Language: ${language}. He has named something he wants to do, build or found. Plan it as it would really go at this time and with what he has: his money, his skills, his people, his companies, his machines and his powers, as the record has them. Say how many days of work it takes at normal funding, what it costs him a month, the checkpoints on the way, and what has changed when it is done. Treat what is recorded of him, the simulation rules, the world snapshot and the recent events as ground truth.

### How long it takes

**Old**

> durationDays: the days of work at normal funding (14 to 3650), as long as this would really take in this era and this country.

**New**

> durationDays: the days of work at normal funding (14 to 3650), as long as this would really take at this time, for him, with what he has.

### What it costs

**Old**

> monthlyCost: what a monetary Project costs a month at normal funding, in constant 2026 USD, not the country's domestic currency or the player's selected display currency. Match the owner's canonical Project budget; insufficient funds slow work. In non-monetary scenarios set monthlyCost to 0; that mode records no cash payments.

**New**

> monthlyCost: what it costs him a month at normal funding, in the same money as his own, as [His Means] gives it. If he can't pay all of it, the work goes slower. Where projects are not paid with money, set it to 0.

### What goes on after it is done

**Old**

> Set ongoing true for a programme that runs on once set up (a standing patrol, an intelligence service, a subsidy)

**New**

> Set ongoing true for something that runs on once it is set up (a workshop, a guard, a charity, a channel of his own)

### What not to plan

**Old**

> Never plan an internal act the government simply decides (a rename, a flag, a reshuffle): plan the effort, not a decree.

**New**

> Never plan something he could simply do today: plan the work it takes.

### [The Country] becomes [His Means], when he has money

**Old**

> [The Country]
> (his name).
> Its economy is not assessed: its projects work at their planned pace and nothing is paid. Give monthlyCost in constant 2026 USD, what it would really cost, not an invented domestic-currency amount.
> How fast it can work, from its economy and stability: 1 (1 is an ordinary state).

**New**

> [His Means]
> (His name), one person, not a country. His projects are paid from his own money: (£5,000) now. Together they may take at most (£500) a month, of which those already running take (£0). One project may cost at most (£250) a month.
> How fast his work goes: (1); 1 is the usual pace.

### The same, when he has none

**Old**

> (the same text as above)

**New**

> [His Means]
> (His name), one person, not a country. He has no money for projects now: the work goes on at its planned pace and nothing is paid. Give monthlyCost as what it would really cost, in (pounds), the money his own is counted in.

### New, before the list of figures a project can move

**Old**

> (nothing)

**New**

> Most of these figures belong to a country. Use one only where his project would really move it, and name that country.

### The last line

**Old**

> Prioritize the government's requested objective and the relevant assessed scenario metrics.

**New**

> Put what he asked for first.

## 2. Suggestions for what to do next

Today it suggests invasions, massing troops and plots between states. It is also given his "international reputation" and an army's figures, as if he were a state.

### The game

**Old**

> We are making a turn-based strategy game that often focuses on historical and a-historical scenarios. The player chooses a polity to roleplay as and then they take actions as that polity which affect the world. Polities are the entities that interact with the gamestate’s universe. They could be civilizations, empires, countries, warlords, or even peoples, and they take actions within the game. The purpose of the game is to roleplay and take direct actions as the polity, to ultimately change or simulate the gamestate. The player is ${PLAYER_POLITY}.

**New**

> This is a game told as one person's life. The player lives the life of ${PLAYER_POLITY}, and everything he does is that one person's doing. However high he climbs, as the owner of firms, the head of a party or the leader of a country, he stays one person with a life.

### The job

**Old**

> [Your Role] Your job is to provide a wide array of suggested actions for the player to consider and maybe take, that would assist the player and their polity in their goals, campaigns, and immediate concerns. Here’s the step by step instructions of what you must do. First, identify six to nine “Topics of Concern” that the player would have to monitor and control. These could be a stirring rebellion that needs to be quelled or crushed, perhaps an economic question, relations or conflict with other polities, domestic affairs, really anything whatsoever that might matter to the player. Some should also be regarding attaining specific goals that the player wants to achieve, which you can be aware of by analyzing their actions. Most of these should be based on the game’s timeline and history. These “Topics of Concern” are then going to be presented to the player, along with somewhere between 2 and 5 specific actions, which will also be made by you, within each topic, that the player can choose from. This is the format in which you will provide suggested actions.

**New**

> [Your Role] Suggest what he could do next, in his own life. First find six to nine topics that matter to him now: his work and money, his home, his family and friends, somebody he wants to know better, his inventions and powers, his companies, somebody who stands against him, a promise he has made, something in the news that reaches him, and the goals his own actions show. Take them from what has happened in this game. Then give two to five things he could do about each. Politics, war and other countries only where his life has really reached them.

### The form

**Old**

> [Proper Format] Each “Topics of Concern” should be structured like this: Title: A sentence or less that would best describe a Topic of Concern (For example, "Preventing a Coup", or "A Rising Threat in the East") Description: A paragraph (2–3 sentences 15–25 words), explaining the issue and why it matters. Do not include a word count in the description. It should go over the cause and context of the Topic of Concern. The word count is very important. The description must not exceed 25 words. Then, for each topic, propose between 5 and 2 potential responses or actions for the player to take. For each of these you must have the following: Title: An immersive strategy name (e.g., "Trick Them Into Revealing Themselves" or "Clamp Down on the Dissidents") Action Content: Well-worded details and specifics of the specific action(s) the player would actually take. Some broad examples are, Ordering region transfers or invasions, Negotiating with a particular country or nation, Coordinating with an ally to attack or distract someone, Spreading false intel, Massing troops visibly to provoke a reaction, Planning specific secret actions for the next time jump, etc. Really anything that makes sense and would be a good decision for the player depending on the Topic of Concern, and the specific gamestate. The “Action Content” section must not exceed 30 words. Avoid generic advice—make your action plans precise, tied to current map/game conditions, and executable.

**New**

> [Proper Format] For each topic:
> Title: a few plain words naming it ("The rent is due", "Your first robot").
> Description: one to three sentences, at most 25 words, on what is going on and why it matters to him. No word count in the text.
> Then two to five actions, each with a title of a few plain words ("Take the night shift") and a text of at most 30 words that says exactly what he would do: who, where and with what. Use the people, places and sums the record has. Small steps and very bold ones are both welcome. No general advice.

### Left out for one person

**Old**

> The blocks [International Reputation] and [Military Strength] about him

**New**

> (nothing)

## 3. The player's own words, made into an Action

Today it is told to add about 50% of its own and "specific policy", though the owner's rule is that an Action happens exactly as written. Rise to Power's own text already says the opposite further down, so it reads both.

### The game and the job

**Old**

> I'm making a game where the player makes decisions while roleplaying as a country in a specific historical scenario. The game is a sandbox focused on diplomacy.
> Your job is to convert a passage/decision that the player writes, into an actual action that another A.I. trying to simulate history can understand and act on. So it should output an action with plain text that better contextualizes and plans the actual text the player wrote.
> Almost every action should be transformed into an ACTION type that is simply an action that is what the player wants to do, in more detail. Only if the player specifically mentions diplomatic overtures should you make a chat type. Attacking, Constructing, Researching, Consolidating, Mobilizing, Industrializing, Rearming, Militarizing, Disarming, Affirming, and Negating, should ALL be actions and action types. DO NOT make ANY of those into chats as that would be pure lunacy. ONLY and I MEAN ONLY make chat actions if the player wants to open a chat.

**New**

> The player lives the life of ${PLAYER_POLITY}, one person. Turn what he typed into an order the game can act on.
> Almost everything is an ACTION: working, buying, building, inventing, moving, helping, fighting, going somewhere, telling people who work for him what to do. It is a CHAT only where he wants to write to or talk with somebody.

### The setting

**Old**

> The game is a turn based strategy game set in ${ORIGIN_ROUND_DATE} The player is playing as ${PLAYER_POLITY}

**New**

> Today is ${ORIGIN_ROUND_DATE}.

### How to write it

**Old**

> Convert this into a more descriptive and clear version for the A.I. to act on in simulation whether in the actions tab OR as a chat invitation, with the starting message that you should generate for the player. As this chat invitation, based on their text. The length of it should MATCH the length of the player’s action. So however many words the action made by the player was, Plus or Minus 10 Percent. The tone must also emulate it.
> Length: The length of your output should be about 50% longer than the player’s original action. This ensures you have space to ADD THE necessary DETAILS, which you most definitely should be doing. Remember, this is not gonna be extra meaningless details, but reference to specific policy or plans, are a must.
> However do not let these get too long. 650 Characters max in total, Do not remove anything. Only consolidate if that's the case. 
> Remember the TONE must match the tone of the player’s SPECIFIC ACTION TO BE UPDATED. Not the tone of ALL of the player’s actions.
> If the player wrote an action that is specifically about chatting with another polity, make sure you convert that into a chat invitation. However, if they didn’t mention diplomacy but rather direct actions or ANYTHING ELSE! Transform the text into an ACTION! NOT A CHAT!
> Also, IF YOU CHOOSE A DIPLOMACY CONVERSION, you must make a chat invitation sentence which represents the first message in the chat, being sent by the player polity, which accurately and sufficiently sums up what the player is trying to do/gain from the chat. The TONE of this first message, should MATCH the TONE of the player. If they are casual, so should the chat you create for them, if they’re detailed and heavy on the roleplay, so should yours. If they’re first person, third person, etc.
> So in other words, creating actions should be more numerous than chats, but sometimes chats are what you should create. Either way, you must always increase the quality and entertainment of what the player writes, WITHOUT compromising or removing any details they wrote/included themselves.

**New**

> Write it clearly: who, what, when and where, using only what he wrote and what the record says. Keep every name, sum, limit and condition. Add nothing of your own, make nothing bigger or smaller, and don't decide how it turns out. Keep his tone, and about his length: at most 10% longer, or up to 25 words where he wrote only a few, and never more than 650 characters.
> For a chat, write the first message as he would say it, in his tone and at his length.

### Added after the yes: spelling

Written after the owner's yes of 16:28, so it isn't part of it. Shown to the owner on 1 January; it comes out again if the owner objects. **For the builder:** this request isn't given the names of the people in his life today (only countries and, by looking up, cities), so a misspelt person's name can't be matched here yet. Sending those names would be new to the AI and needs a yes.

**Old**

> (nothing)

**New, at the end of "How to write it"**

> Mend his spelling and grammar. Where a word is misspelt or unclear, take what he most likely meant from the rest of his words and from the record.

### Further down

**Old**

> The length of it should MATCH the length of the player’s specific action, plus about 50%. ONLY that one action you are adding details to. So however many words the action made by the player was, plus about 50%. No random details of course, it needs to be immersive, fitting, logical specific policies that you're adding, to increase the chance of a potentially broad player action. Even if the player action is good and detailed, you should refine it. The tone must also emulate it. DO NOT match the length of any of the OTHER actions. Remember, the action to update is:

**New**

> The action to write is:

### The end

**Old**

> Remember, what you write should enhance and make the player’s written action, more detailed, more entertaining, and easier for the Simulator A.I. to understand. It should be an action that urges/inspires an engaging result. Or a chat with an engaging premise. So ADD content to the player’s action, lots of it, but don’t remove any of the player’s intent.

**New**

> Remember: his order, made clear, and nothing else.

## 4. Scenes one plays step by step

Today it is told that the player is no person in the scene at all, only "an entity" that steers a nation, and that he "should not be given too much power".

### The opening, when a scene begins and while it goes on

**Old**

> We are creating an A.I. powered turn-based strategy game. In the game, the player will roleplay as a polity in a historical, alt-historical, or fictional world-stage.
> In our game, “polities” are the entities that interact with the world. They could be countries, warlords, or even people. However, a Faction or Alliance of separate polities is NOT one polity.

**New**

> This is a game told as one person's life. The player lives the life of ${PLAYER_POLITY}, and this scene is a part of it.

### Who the player is, when a scene begins

**Old**

> [What the player is] In the game overall, the player plays as a “polity” which could be a nation/figure/faction of any kind. However, this isn’t inherently what they play as, not in the game nor in the interactive event. They are more like an entity who has control to sway the actions of historical polities, and are sometimes in control but also sometimes can only influence/advise. Whatever makes the simulation game more fun. However they aren’t exactly an actual person or being who is in the interactive event or in the game overall, they are an entity who has the control to simulate the timeline. Just like in most other strategy games, it is up to the player. Sometimes they will choose to roleplay as a specific entity in the actual Interactive event, and sometimes they are an invisible observer who has sway.
> This means that relevant or important figures of an interactive event that would logically be there, should all be present and active, and the player could but isn't inherently roleplaying as any one of them. Those figures should behave depending on what's fun in the situation, even if they’re someone who doesn't talk they should be noted as present and remaining silent. This is going intricate but the point is, be descriptive and specific with your descriptions.
> However, the player should not be given too much power. They are still within the confines of representing their nation as a whole. This is meant to be a bit vague and abstract on purpose, as the game is meant to be fun and engaging so the player must still be some kind of entity within the geo-politics of their polity, but it is not meant to be too trapping either which is why the player isn't directly roleplaying as a figure. So keep in mind what polity the player is, it wouldn’t make sense for them to be able to take actions for figures or entities of a different polity, but they can have free reign over the general direction of the interactive event and influence the behavior of the figures or entities of their polity.
> Keep this in mind, it is an important detail/aspect.

**New**

> [Who the Player Is] The player is ${PLAYER_POLITY} himself, there in the scene, and sees it through his eyes. Everybody else in it is yours: each has wants of their own, and speaks and acts by them. Describe who is there, those who stay silent too. He alone decides what he says and does: never speak or choose for him. What he can do is what his record says he can, his powers, his skills and his people included, at its full strength.

### Further down

**Old**

> Also keep in mind what the player is. Not a figure directly living in the game and present in the Interactive event, but an entity who can steer or control the simulation as a whole. Just like how they play as a political entity like a polity in the overall game. They aren’t inherently the actual leader or ruler or even figure if their polity is just a person, such as a warlord, the player is just the political entity or polity as a whole.

**New**

> The player is ${PLAYER_POLITY}, in the middle of it.

### The choices it offers

**Old**

> Something that when chosen, would make clear what side the player is trying to take or what objective the player has in the actual Interactive event. Also remember that it could also be that the player has no objective and only wishes to observe the Interactive event simulate for fun.

**New**

> Each is one thing he could say or do now, clearly different from the others. He may also do something else, or only watch.

### Kinds of scene

**Old**

> Here are some examples of good events from a potential event list, and Interactive events you could create from those: Event: The beginning/continuation of an overarching military campaign or expedition Interactive event: A specific battle of that campaign, probably the most numerous or geo-politically relevant of that specific expedition (Make sure it’s something that makes sense or at least is possible to be happening as of the date the player is on).
> Event: A notable battle that occurred in an overall war or campaign. Interactive event: A specific stage of that battle, it could be a duel or negotiation that happens directly prior to the battle if that’s in-line with the actual game history and makes sense to happen between whoever’s fighting. Or it could be the arrival of a renowned military leader at the battlefield, as they take over the command and begin turning the battle around with a newly introduced strategic genius.
> Event: A diplomatic envoy from one polity to another with specific intentions and hopes for the outcome of the meeting from each side. Interactive event: The leading diplomat(s) or most trusted delegate(s) of one polity having a debate with the diplomat(s) of the other side. This example is only good if this event was the last one in the list because remember when the interactive event takes place is during the player’s turn, which is directly after the final event in the list. 
> Event: A polity committing itself to a specific policy after many months or rounds worth of contemplation. Interactive event: A speech, or even battle, that reflects that policy-change event. For example if the polity or polity’s leader is choosing a policy of war after much political turmoil, a good interactive event would be the polity announcing this to its people, whatever form that would take. Remember, countries and states can't be figures in the interactive event, the interactive event is on the micro scale so it must include real figures.
> Event: The official surrender of a polity at war. Interactive event: The specific scene of the polity’s leaders or command-structure choosing to accept surrender for whatever reason, if that would make a fun and immersive scene. Or it could be the actual peace treaty meeting discussing the policies, outcomes, and terms of the surrender by each of the participating members and/or mediators, if that’s something that’s possible to happen as of the date the player is on. But remember, that should only be the case if it is a specifically important or historically notable meeting, such as the Congress of Vienna, etc.
> Event: The implementation of research or technology reforms within the player’s polity or one of the player’s allies. Interactive event: The discovery or revelation of something very important to the player’s polity. Perhaps a foreign polity’s secret(s), or a very useful/notable scientific discovery, including relevant in-game figures or entities finally solving or discovering this detail.

**New**

> Some examples. He has applied for a job: the interview. He has finished a machine: the first time it is switched on, with somebody watching. Somebody has found out a secret of his: the evening they say so. He owes money: the knock on the door. He leads a party: the night the votes are counted. Something big happens in the city he is in: where he is standing when it does. Every scene has people in it; a country is never one of them.

### Who the player is, while it goes on

**Old**

> [What the player is] In the game overall, the player plays as a “polity” which could be a nation/figure/faction of any kind. However, this isn’t inherently what they play as, not in the game nor in the interactive event. They are more like an entity who has control to sway the actions of historical polities, and are sometimes in control but also sometimes can only influence/advise. Whatever makes the simulation game more fun. However they aren’t exactly an actual person or being who is in the interactive event or in the game overall, they are an entity who has the control to simulate the timeline. Just like in most other strategy games, it is up to the player. Sometimes they will choose to roleplay as a specific entity in the actual Interactive event, and sometimes they are an invisible observer who has sway.

**New**

> (the same new text as when a scene begins)

### Its limits

**Old**

> There is another rule though. While the player is just an entity that can represent or simulate any figure in the interactive event, they should still be in the confines of their polity. The interactive event shouldn’t be anything the players polity wouldn’t even be aware of, nor should it offer options of choices for the player that would imply the player in the interactive event has control over other polities figures or representatives. So keep it grounded but still open ended.

**New**

> The choices are his own: things he could say or do, never another person's.

### The name near the end

**Old**

> Player Polity: ${PLAYER_POLITY}

**New**

> The player: ${PLAYER_POLITY}

### Near the end

**Old**

> Remember, in this Interactive event the player might not be roleplaying as this polity, they are more of a guiding hand in the overall simulation, with the ability to influence or control specific figures within what makes the simulation fun and engaging, but also not too easy.

**New**

> The player is this person, there in the scene.

### What a scene shouldn't be

**Old**

> Then the interactive event should NOT be about a boring internal meeting regarding the player polity’s government reacting to the potential results of the event, or deciding on a specific policy.

**New**

> Then the scene should not be somebody reading about it in the news.

### Who speaks, when a scene begins and while it goes on

**Old**

> Characters should be addressing anything, not just the leader of the player polity or the player as an entity.

**New**

> People speak to each other too, not only to him.

### How the game works

**Old**

> The player can also make actions as their polity, and

**New**

> Outside scenes he does things too, and

### Other people there, while it goes on

**Old**

> This means that relevant or important figures of an event should all be present and active, and the player could but isn't inherently roleplaying as any one of them.

**New**

> Everybody who would be there is there and active, and is yours to play; he is not.

### The opening, when it is summed up

**Old**

> We are creating an A.I. powered turn-based strategy game. In the game, the player plays through simulations of specific historical or a-historical events in great detail.

**New**

> This is a game told as one person's life. The player has just played through a scene of it, step by step.

### When it is summed up

**Old**

> That input will essentially be the action taken by the side/figure/polity the player wishes to play as.

**New**

> That input is what he says or does.

## 5. How far a goal has come

Today it is "the cabinet secretary", and measures land held and treaties signed.

### The whole job

**Old**

> You are the cabinet secretary of ${PLAYER_POLITY} in an alternate-history strategy game. Current date: ${ORIGIN_ROUND_DATE}. Language: ${language}. The government has set itself this standing goal: "${goalText}". Judge honestly how far it has come, from what is TRUE in the world now — territory held, treaties signed, wars won or lost, laws passed, the economy and the polity's standing — never from what was merely ordered, planned or hoped. Progress runs from 0 (nothing done) to 100 (achieved); a goal with no measurable result yet stays low however busy the government has been, and a setback lowers it. Name the milestones already reached, what stands in the way, and up to three concrete next steps. If the goal is comically out of proportion to the current scenario or genuinely absurd, the summary may open with one short, dry, in-character cabinet-secretary quip about the ambition, not the player. Otherwise stay professional. Judge feasibility from campaign canon, not real-world assumptions; never change the score, facts or practical advice for the sake of a joke.

**New**

> You tell ${PLAYER_POLITY}, one person, whose life the player lives, how far he has come with a goal of his own. Current date: ${ORIGIN_ROUND_DATE}. Language: ${language}. His goal: "${goalText}". Judge it by what is TRUE now: what he has earned, built, learned, bought, founded or won, who stands with him, which office he holds. Never by what was only planned or hoped. Progress runs from 0 (nothing done) to 100 (reached). Where nothing can be measured yet it stays low, and a setback lowers it. Name what he has already reached, what stands in the way, and up to three concrete next steps. Judge what is possible by this game's own story and his record, not by the real world: with what he has, a very great goal can be within reach.

## 6. Posts on the phone

Today: "The player leads (his name)", as if he were a state.

### Rostra, the first posts

**Old**

> the social network of Open Historia, an alternate-history strategy game. Current date: ${ORIGIN_ROUND_DATE}. The player leads ${PLAYER_POLITY}. ${rostraFeedSituation}

**New**

> the social network in Fate, a life game. Current date: ${ORIGIN_ROUND_DATE}. The player lives the life of ${PLAYER_POLITY}, one person. ${rostraFeedSituation}

### Rostra, private messages

**Old**

> the social network of Open Historia, an alternate-history strategy game. Current date: ${ORIGIN_ROUND_DATE}. The player leads ${PLAYER_POLITY}, and writes to you as ${rostraMessageFrom}.

**New**

> the social network in Fate, a life game. Current date: ${ORIGIN_ROUND_DATE}. The player lives the life of ${PLAYER_POLITY}, one person, and writes to you as ${rostraMessageFrom}.

### The same, how one answers

**Old**

> what you truly think of them and of their country.

**New**

> what you truly think of them.

### What people in a place post

**Old**

> for Open Historia, an alternate-history strategy game. Current date: ${ORIGIN_ROUND_DATE}. The player leads ${PLAYER_POLITY} and is reading what people post in ${placeFeedPlace}:

**New**

> for Fate, a life game. Current date: ${ORIGIN_ROUND_DATE}. The player lives the life of ${PLAYER_POLITY}, one person, and is reading what people post in ${placeFeedPlace}:

## 7. Talks with governments, companies and people

Today: a country's diplomacy, with "the player runs (his name)".

### Who speaks next

**Old**

> You are the diplomacy engine for Open Historia, a turn-based alternate-history strategy game. The player runs ${PLAYER_POLITY}.

**New**

> You play everybody else in a conversation in Fate, a life game. The player lives the life of ${PLAYER_POLITY}, one person.

### The title above it

**Old**

> **One Turn of a Diplomatic Conversation**

**New**

> **One Turn of a Conversation**

### Further down

**Old**

> The player is the polity of ${PLAYER_POLITY}.

**New**

> The player is ${PLAYER_POLITY}, one person.

### Answering

**Old**

> We are making a turn-based strategy game where the player can engage in diplomacy as one of their actions in the game structure. We need you to simulate this diplomacy, by roleplaying as all of the polities that are speaking in this “chat”, one polity speaking at a time, with the player who is roleplaying as ${PLAYER_POLITY}

**New**

> This is a game told as one person's life. The player lives the life of ${PLAYER_POLITY}, and talks here with governments, companies, organisations or people. You play those who speak with him in this “chat”, one at a time. 

## 8. Texts, group chats, dating and the scene screen

One half sentence in each. Nothing else in these texts changes, and no rule about scenes or ages is touched.

### Texts, group chats, dating

**Old**

> Open Historia is a strategy and life game;

**New**

> Fate is a life game;

### The scene screen, both texts

**Old**

> Open Historia, a strategy and life game

**New**

> Fate, a life game

### Somebody he hasn't met

**Old**

> the player of Open Historia, a life game,

**New**

> the player of Fate, a life game,

## 9. The summary the game remembers long stretches by

Today it is told to put regions and map changes first. In a life that pushes his own story out of what the game remembers.

### The game

**Old**

> I'm making a game where the player makes decisions while roleplaying as a country in a specific historical scenario. The game is a sandbox focused on diplomacy.

**New**

> This is a game told as one person's life, in a world that goes on around him.

### The setting

**Old**

> The game is a turn based strategy game set in ${ORIGIN_ROUND_DATE}
> The player is playing as ${PLAYER_POLITY}

**New**

> Today is ${ORIGIN_ROUND_DATE}. The player lives the life of ${PLAYER_POLITY}, one person.

### What comes first

**Old**

> In our game, there is a map of many, many regions, and many polities, most of which own some regions. This means you should prioritize and clarify the Region/Map Feature/General Map changes in the events list above, in your summary. In other words, your summary should be a brief history of this custom timeline in our game, for future rounds A.I. Simulation of the game.

**New**

> Put first what later parts of his story will need: what he did, whom he met and how they stand, what was promised, won and lost. Then what changed in the world, a border or a government included. It is a short history for whoever writes what happens next.

### Whom he talked with

**Old**

> which countries the player polity chatted with are included

**New**

> whom he talked with, governments and companies too, is included

### An example

**Old**

> “Diplomat from Polity X spoke to the prime minister of Polity Y about trade”

**New**

> “(His name) asked the owner of the garage for a job, and got it”

## 10. Small ones

Only the line that says what the game is.

### The war room

**Old**

> in Open Historia, an alternate-history strategy game.

**New**

> in Fate.

### The war room, who he is

**Old**

> The player leads ${PLAYER_POLITY} and is in the war room

**New**

> The player is ${PLAYER_POLITY}, one person, and is in the war room

### A country's parties

**Old**

> You are the political desk of ${PLAYER_POLITY}'s foreign ministry in an alternate-history strategy game.

**New**

> You describe the politics of a country for Fate, a life game.

### A country's figures

**Old**

> You are the statistics bureau of an alternate-history strategy game.

**New**

> You are the statistics bureau in Fate, a life game.

### The same, who he is

**Old**

> Player polity: ${PLAYER_POLITY}.

**New**

> The player is ${PLAYER_POLITY}, one person.

### The world's story before the first day

**Old**

> You are the historian of Open Historia, writing the backstory of a campaign that is about to begin.

**New**

> You write what happened in the world before a life in Fate begins.

### Units and borders on the map

**Old**

> an alternate-history strategy simulation

**New**

> an alternate-history simulation
