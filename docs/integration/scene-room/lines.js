// Her lines for the scene screen. One line is [what she does, what she says]; either may be "".
// Three sets: `fresh` (new to him), `some` (a few nights in), `used` (knows him well); `any` fits all three.
// The AI's own lines for tonight, and any he adds himself, go in front of these.
export const LINES = {
  kiss: {
    fresh: [["She kisses you back, careful at first.", ""], ["Her hands find your shirt and stay there.", "You're making me nervous. Good nervous."], ["She laughs against your mouth.", "Sorry. I've been thinking about this all night."], ["She goes up on her toes for it.", "Do that again."]],
    some: [["She pulls you in by the collar.", "I missed that."], ["She kisses you slowly, like she has all night.", ""], ["Her fingers go into your hair.", "Don't rush off anywhere."], ["She smiles into it.", "Hello, you."]],
    used: [["She's already reaching for you.", "Took you long enough."], ["She kisses you like she's picking up where you left off.", ""], ["She bites your lip, just a little.", "I know exactly what you're doing."], ["She holds your face in both hands.", "Come here."]],
  },
  undress: {
    fresh: [["She lets you, watching your face.", "Leave the lamp on. I want to see you."], ["She helps with the last button.", "My hands are shaking. Ignore them."], ["She pulls the sheet up, then lets it drop again.", "Okay. Your turn."]],
    some: [["She's quicker at it than you are.", "Come on, keep up."], ["Your shirt goes somewhere behind her.", "Much better."], ["She takes her time and makes you watch.", ""]],
    used: [["Her dress is on the floor before you've sat down.", "What? I've been waiting since dinner."], ["She does it herself, eyes on you the whole time.", ""], ["She pushes you back on the bed first.", "Stay there. Look at me."]],
  },
  notyet: {
    any: [["She puts a hand on your chest.", "Not yet. Kiss me first."], ["She keeps you where you are.", "Slow down. We've got all night."]],
  },
  closer: {
    fresh: [["She holds her breath, then lets it go.", "Slowly. Oh... slowly. There's a lot of you."], ["She grips your arms hard.", "Wait. Wait. Okay... now."], ["Her eyes close.", "Give me a second to get used to you."]],
    some: [["She wraps herself around you.", "Oh. I'd forgotten how much you are."], ["She breathes out against your neck.", "There. Stay just like that a second."], ["Her back arches.", "Every time. Every single time."]],
    used: [["She takes all of you at once and doesn't look away.", "That's what I wanted."], ["She pulls you the rest of the way herself.", "Don't be polite about it."], ["She sighs like she's come home.", "There you are."]],
  },
  slower: {
    fresh: [["Her shoulders come down.", "Yes. Like that. Just like that."], ["She settles under you and finds your hand.", "That's better. I can feel everything."], ["She breathes with you.", "Don't change anything."], ["She opens her eyes again.", "You're being so careful with me."]],
    some: [["She moves with you, slow and easy.", "Mm. Stay there."], ["Her nails trail down your back.", "You're teasing me."], ["She tips her head back.", "Slow is good. Slow is very good."]],
    used: [["She groans and tries to pull you back in.", "Don't you dare slow down."], ["She narrows her eyes at you.", "You're doing this on purpose."], ["She gives in to it, bit by bit.", "Fine. Make me wait, then."]],
  },
  harder: {
    fresh: [["She gasps, and nods.", "Okay. Yes. A bit more."], ["She holds on to you with both hands.", "Oh... I didn't know I'd like that."], ["Her voice goes.", "Don't stop."]],
    some: [["Her legs tighten around you.", "Yes. There. Right there."], ["She says your name into your shoulder.", "Harder."], ["She stops trying to be quiet.", "The neighbours can cope."]],
    used: [["She meets you every time.", "Harder. I'm not made of glass."], ["She laughs, out of breath.", "There he is."], ["Her nails dig in.", "More. Give me all of it."], ["She can't finish the sentence.", "Oh, you... don't... don't stop."]],
  },
  keep: {
    any: [["She moves with you.", "Just like that."], ["Her breath is quick against your neck.", ""], ["She hooks a leg around yours.", "Keep going."], ["She finds your eyes and holds them.", ""], ["You're both making too much noise. Neither of you cares.", ""]],
  },
  still: {
    fresh: [["Neither of you moves. You can feel her heart going.", "This is nice. Just this."], ["She relaxes around you, a little at a time.", "Okay. I'm getting used to you."]],
    some: [["She holds you there.", "I can feel your pulse."], ["She goes quiet and just looks at you.", ""]],
    used: [["She lasts about four seconds.", "You're cruel. Move."], ["She squeezes, on purpose, and watches your face.", "Two can play at that."]],
  },
  ask: {
    fresh: [["She nods, and means it.", "I'm good. Really good. Thank you for asking."], ["She kisses your cheek.", "I'd tell you. I promise."]],
    some: [["She strokes your jaw.", "I'm more than okay."], ["She smiles.", "You're sweet. Now carry on."]],
    used: [["She laughs.", "Do I look like I'm complaining?"], ["She pulls you down by the neck.", "Ask me again and I'll throw you out."]],
  },
  hurt: {
    fresh: [["She flinches and grabs your arm.", "Ow. Wait. That hurts a bit."], ["She pulls back from you.", "Oh... that's too much. Slower, please."]],
    some: [["She winces.", "Ah... easy. Not that hard."], ["Her hand goes flat on your stomach.", "Hang on. Too deep."]],
    used: [["She hisses and stops you with one hand.", "Ow. Give me a second."]],
  },
  eased: {
    any: [["You feel her let go of the breath.", "Thank you. That's it."], ["Her grip on your arm loosens.", "Better. Much better."], ["She kisses your shoulder.", "Now I'm with you."]],
  },
  stops: {
    any: [["She pushes you off and sits up.", "No. I said it hurts. Stop."]],
  },
  sorry: {
    any: [["She looks at you for a while, then leans back in.", "Okay. Just hold me tonight."], ["She lets out a breath.", "I know you didn't mean it. But listen to me next time."]],
  },
  wantsSlower: { any: [["She puts her mouth to your ear.", "Slow down for me."]] },
  wantsHarder: { any: [["She pulls you in by the hips.", "Harder. Please."]] },
  wantsKiss: { any: [["She lifts her chin.", "Kiss me."]] },
  nearHer: {
    any: [["Her whole body goes tight.", "Oh... I'm close. Don't change anything."], ["She stops talking. Her hand is a fist in your hair.", "Nearly... nearly..."]],
  },
  nearHim: { any: [["You can't hold on much longer, and she knows it.", ""], ["You're right on the edge.", ""]] },
  finishHer: {
    fresh: [["She shakes, and hides her face in your neck.", "Oh my God."], ["It takes her by surprise. She clings to you until it passes.", "I've never... not like that."]],
    some: [["She arches, says your name, and goes soft in your arms.", ""], ["She holds you still until it's gone through her.", "Don't move. Don't move."]],
    used: [["She doesn't try to be quiet about it.", "Yes. Yes. Oh..."], ["She laughs when she gets her breath back.", "That's one."]],
  },
  finishHim: {
    any: [["She holds on to you through all of it.", "I've got you."], ["You drop your head on her shoulder. She strokes your back.", ""], ["She watches your face the whole time.", "I love that look."]],
  },
  both: { any: [["It takes you both at once, and for a bit there's nothing else.", ""], ["You go together, holding on.", "Oh... with me. Stay with me."]] },
  holdback: { any: [["You stop just in time. She feels it and grins.", "Close?"], ["You breathe through it.", "Good. I'm not done with you."]] },
  tired: {
    any: [["She goes limp in your arms, damp and happy.", "I need a minute. I mean it. My legs have gone."], ["She laughs and pushes your hand away.", "Water. Then we'll see."]],
  },
  hold: {
    fresh: [["She tucks herself under your arm.", "Can I stay?"], ["She draws on your chest with one finger.", "I was so nervous. Could you tell?"]],
    some: [["She fits herself against you.", "This is my favourite bit."], ["She's half asleep already.", "You're very warm."]],
    used: [["She steals your pillow and most of the duvet.", "Mine."], ["She puts her cold feet on you.", "You love it."]],
  },
  water: { any: [["She drinks half the glass and hands it back.", "You're a good man."], ["She sits up with the sheet round her.", "My hero."]] },
  again: {
    fresh: [["Her eyes go wide.", "Already? ...Okay. Gently."]],
    some: [["She looks down, then up at you.", "How are you even... all right then."]],
    used: [["She's already pulling you back.", "I was hoping you'd say that."]],
  },
  toosoon: { any: [["She shakes her head, smiling.", "Not yet. I'm still recovering from the last one."]] },
  grip: { any: [["Her body holds on to you by itself, and draws you in.", "What is that? Don't... don't stop it."], ["Neither of you moves, and it still builds.", "How are you doing that?"]] },
  slowtime: { any: [["The rain hangs in the window. The moment stretches, and you both stay in it.", "It feels like it's been an hour."], ["The clock stops ticking. She doesn't notice. She only notices you.", ""]] },
  mend: { any: [["Warmth goes through her from your hand, and the ache is gone.", "Oh. I feel... I could run a mile."]] },
  // While it plays by itself: short, half-said, often nothing at all.
  flow1: { any: [["", "Mm."], ["Her breath catches.", ""], ["", "Yeah. Like that."], ["Skin, breath, the rain.", ""], ["", "Stay there."], ["She's stopped talking.", ""], ["Her fingers open and close on your back.", ""], ["", "Oh..."]] },
  flow2: { any: [["", "Yes."], ["Her hand closes on your arm.", ""], ["", "There. There."], ["Neither of you has to think any more.", ""], ["", "Don't stop."], ["Her head goes back.", ""], ["", "God, yes."], ["You've lost track of whose breath is whose.", ""]] },
  flow3: { any: [["", "Yes... yes..."], ["She's holding on with everything she's got.", ""], ["", "Right there, right there..."], ["She can't get a whole word out.", ""], ["", "Oh God. Oh God."], ["Everything else has gone. There's just this.", ""], ["", "More."]] },
  builds: { any: [["It's picking up by itself now. Neither of you decided to.", ""], ["She moves faster, so you do too.", ""], ["Something changes, and you both feel it.", "Oh... yes. Now."]] },
  herself: { any: [["She doesn't wait for you.", ""], ["She's done asking.", "Like this."]] },
  quick: { fresh: [["Buttons go everywhere. She's laughing and shaking at once.", "We're really doing this."]], some: [["You don't make it further than this. Half your clothes are still on.", "Now. Right now."]], used: [["She's got your belt undone before the door's shut.", "Don't talk. Just... yes."]] },
  tooquick: { any: [["She puts a hand on your chest, and she's smiling.", "Not that fast. Kiss me first."]] },
  over: { fresh: [["It's over almost before it started. She holds on to you anyway.", "Come here. That was lovely."]], some: [["You're both laughing, out of breath.", "That was quick. I'll take it as a compliment."]], used: [["She lifts her head and looks at the clock.", "Was that it? ...I'm joking. Mostly."]] },
  after: { any: [["You look after her until she gets there too. She pulls a pillow over her face.", "Okay. Okay. Now we're even."], ["You take your time over her. She says your name twice, and then nothing for a while.", ""]] },
  drink: { any: [["She takes the glass and doesn't drink from it.", "Are you trying to get me drunk, or just being nice?"], ["You clink glasses. She keeps her eyes on you over the rim.", ""]] },
  music: { any: [["She laughs when she hears what it is.", "This one? Really? ...Fine. I love it."], ["The room goes softer. So does she.", "Good choice."]] },
  dance: { fresh: [["She steps on your foot, then puts her head on your shoulder.", "I can't dance. Don't stop."]], some: [["You turn slowly on the rug. Neither of you is listening to the music.", "You're good at this."]], used: [["Her hips know exactly what they're doing to you.", "Dancing. Is that what we're calling it?"]] },
  shoulders: { any: [["Her head drops forward and a week falls off her.", "Oh, that's unfair. Don't ever stop."], ["You find the knot she always gets. She melts.", "How do you always know?"]] },
  loves: { any: [["Her whole face changes.", "Oh. This. This is my favourite."], ["She goes quiet, then very much not quiet.", "Remember this one."], ["She grabs hold of you like you might stop.", "There it is. Don't you dare forget that."]] },
  beautiful: { fresh: [["She hides her face, and she's smiling.", "Stop it. ...Say it again."]], some: [["She looks at you for a long moment.", "You mean that, don't you?"]], used: [["She raises an eyebrow.", "I know. Keep talking."]] },
  around: { any: [["The rain gets louder for a while.", ""], ["A siren goes by, a long way down.", ""], ["Somebody's phone lights up. Neither of you looks.", ""]] },
  talk: { any: [["She turns her head to look at you.", "Say that again."], ["She smiles at the ceiling.", "You can't just say things like that."], ["She thinks about it.", "Ask me in the morning."]] },
};
// What he did, said back in a few words above her answer.
export const DID = {
  kiss: ["You kiss her.", "You find her mouth again.", "You kiss her neck."], undress: ["You start on her buttons."], closer: ["You move over her and into her arms."], notyet: ["You try to pull her closer."],
  slower: ["You slow down.", "You take your time."], harder: ["You push harder.", "You give her more."], keep: ["You keep going.", "You hold the same pace."], still: ["You stop moving and stay there."],
  drink: ["You pour her a drink."], music: ["You put a song on."], dance: ["You hold out a hand and dance with her."], shoulders: ["You stand behind her and rub her shoulders."], beautiful: ["You tell her she's beautiful."], tell: ["You ask her what she likes."], ask: ["You ask if she's okay."], ease: ["You ease off."], holdback: ["You hold back."], letgo: ["You let go."],
  hold: ["You pull her in close."], water: ["You fetch her a glass of water."], again: ["You kiss her shoulder. Then lower."], sorry: ["You tell her you're sorry."], grip: ["You let The Grip take over."], slowtime: ["You slow time."], mend: ["You put your hand on her and mend what hurts."], stop: ["You leave it there."], quick: ["Neither of you can wait."], after: ["You're not finished with her."],
};
export const LABELS = {
  kiss: "Kiss her", undress: "Undress her", closer: "Come closer", slower: "Slower", harder: "Harder", keep: "Keep going", still: "Hold still", drink: "Pour her a drink", music: "Put some music on", dance: "Dance with her", shoulders: "Rub her shoulders", beautiful: "Tell her she's beautiful", tell: "Ask what she likes", ask: "Ask if she's okay",
  ease: "Ease off", holdback: "Hold back", letgo: "Let go", hold: "Hold her", water: "Get her some water", again: "Go again", sorry: "Say sorry", grip: "The Grip", slowtime: "Slow Time", mend: "Mend", stop: "Stop here", quick: "Can't wait", after: "Look after her", sleep: "Fall asleep", talk: "Talk to her",
};
