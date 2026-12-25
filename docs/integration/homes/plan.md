# Homes, garages and cars

**Dropped, 25 December 19:41: too complex, his word. Do not build from this.** What took its place is "His mark on the map" in the one-map plan (`plan/one-map`).

He asked for homes with the garage and cars in the same plan, after the map ([one map](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/one-map/docs/integration/one-map/plan.md), whose shared list, its job 4, comes before this).

![The screen, a mock-up with sample homes](screen.webp)

## What is wrong today (tried on `try/editor` `58251446`)

- `[CHARACTER] item use | name: Jaguar` takes the car off his sheet for good (B-467). `item drive` does nothing.
- Where a thing is kept is free text (`location`). After its flat is sold, a laptop is still "at" the flat.
- The home he lives in can be sold, and then none is his home; nobody asks.
- Work on a home is a list of words (`features`). There are no rooms.
- A property's "Move" button moves it on the map, and reads as moving in.
- A vehicle is a name, a price and a place.
- What works stays: buying, letting, mortgages, business premises, residents, placing on the map, and the four kinds of home (`homeRise.js`) with their parties and big builds.

## The design

### 1. Rooms
A property has `rooms: [{ id, use, name }]`. `use` is one of `living bedroom office gym bar safe workshop garage own`; `own` is his own idea, with a name and a few words on what it is for. The use is a field, never read from the name.

- A home he buys or is given starts with a living room and a bedroom; a `room` home with a bedroom. The Advisor, an Action or the scenario may say others.
- Any number, in any home. No bonus numbers.
- Old `features` stay as they are written, each with "Make it a room". Nothing is guessed.
- A price is shown before he pays (one table, beside `HOME_KINDS`). An Action happens as written, price included.

### 2. Where a thing is kept
A possession gets `at` (the id of a property) and `room` (the id of a room), beside the inventory's `place` and `inside`. A thing is on him, in something, in a room, or somewhere else in words as today.

- `location` stays and is written from `at`, so everything that reads it goes on as it did.
- Old saves: a location that is exactly the name of one of his properties becomes `at` it. Anything else stays in words, with one press to put it in a room. The start things of Rise to Power ("His room in Hackney") are set by us in the scenario.
- A thing in a `safe` counts as hidden while it is there, and is as it was when it comes out.

### 3. Moving and selling
- Buying does not move him in. **Live here** does; **Move it on the map** is the other button.
- Things stay where they are, and **Bring everything here** brings them. Vehicles stay.
- A home sold, given up or lost: what is in it goes to the home he lives in, vehicles too.
- When the home he lives in goes, he picks the next. Until he does, the one with the most of his things. With none left, his things are "in storage" and his town stays.

### 4. Cars, boats and planes
A vehicle gets `ride` (`car motorbike van boat yacht plane helicopter`, or other), `colour`, and `at` a property or a town by name.
- `out: true` on one at a time: he is out in it. It goes where he goes; left somewhere, it is kept there till it is brought.
- People he meets are told what he came in, as they are told his clothes (`presenceCharacterBlock`), unless it is hidden.
- `item use` on a vehicle is going out in it, and never takes it off his sheet.
- No speed, fuel or repairs.

### 5. Rooms he does things in (all of it there already)
| Room | What a press does |
|---|---|
| Living room | a party at home (`press.js`), an evening in (`homeLife.js`) |
| Bedroom | dress from the clothes kept here, or a saved outfit |
| Office | opens Science, the phone |
| Gym | training at home: his gym routine with this as its place |
| Bar | a glass from a bottle kept here (the inventory's `item use`) |
| Safe | hides what is in it |
| Workshop | opens the Workshop |
| Garage | go out in one, bring it back |

### 6. Pictures and scenes
The scene maker has a living room, a bedroom and an office. Each is kept as a **still picture** (about 25 to 40 KB), the same for every home, loaded when the page opens. Rooms without one have a list. A scene at his place opens in the room he is in, where it has a place in the scene maker; he can still change it.

### 7. The Advisor's lines (the ones it knows, with a field more)
```
[CHARACTER] item leave | name: Oil painting | at: Brighton house | room: Office
[CHARACTER] item use | name: Vintage Jaguar
[CHARACTER] item leave | name: Vintage Jaguar | at: Docklands warehouse
[CHARACTER] item update | name: Brighton house | rooms: Gym | price: 9000
[CHARACTER] item update | name: Brighton house | home: yes
```
`rooms` adds, and never takes away. `advisorFiling.js` must let `at` and `room` through. His sheet names the rooms of the home he lives in with what is in each, and of the others only the name and town; what is in those is told as now. **Budget: 300 characters for the Advisor and 150 for a skip** (asked of him). Grouping things by room should save some of that: measure it with `scripts/demo/nativeEvents.sh`.

### Beside the other plans
- **His stats:** "a better home puts him on form" is theirs. This adds no number.
- **The inventory:** on him, in a bag and in a room are one set of functions in `belongings.js`. A room is not a bag: use `at` and `room`, not `inside`.
- **One map:** a home, a car and a business are on its list, and a press opens the page here.

## The job board (nobody starts yet)

| # | Job | Main files | After | Done when |
|---|---|---|---|---|
| 1 | **Rooms, and where things are kept.** Points 1 and 2 | new `rooms.js`, `belongings.js`, `character.js`, `property.js` | the inventory; one map's job 4 | an old save opens with everything where it was; Undo gives rooms and places back |
| 2 | **Selling, moving, bringing.** Point 3 | `character.js`, `rooms.js` | 1 | nothing he owns is ever at a place he has not got; he always lives somewhere |
| 3 | **Vehicles.** Point 4, and B-467 | `belongings.js`, `character.js`, new `rides.js` | 1 | using a car keeps it; people see what he came in |
| 4 | **The Advisor understands it.** Point 7 | `character.js`, `advisorFiling.js` | 1 to 3 | the five lines work; within budget |
| 5 | **The screen,** in place of Properties | `characterScreen.jsx`, new `GameUI/homes/` | 1 | matches the picture; every button of today is there; opens from the map |
| 6 | **Rooms he does things in.** Point 5 | `GameUI/homes/`, `homeLife.js`, `press.js` | 3, 5, the inventory's drinks | each press does what it did where it was |
| 7 | **Scenes at home.** Point 6 | scene opening, with the scene team | 5 | saved scenes unchanged |
| 8 | **Play it through,** an old save; the update notice | tests, `updates/notes.js` | all | no paid AI call |

2, 3 and 5 can go side by side after 1; 2 and 3 meet in `character.js`: agree it first.

## For him to decide

1. The screen and the rooms: right, or changes?
2. A room costs money, shown first (suggested), or is free?
3. Scenes at his place open in the room he is in (suggested: yes).
4. Up to 300 more characters to the AI for the Advisor and 150 for a skip, on top of the inventory's (suggested: yes).
