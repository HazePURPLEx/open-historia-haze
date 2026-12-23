// Where, how and what: the positions, what his hands do, the places, what she loves, and how she talks.
// `deep`: how much more of him she feels in it; `lead`: she sets the pace; `at`: where it works; `did`: his move, said back.
export const POSITIONS = [
  { id: "face", name: "Face to face", sub: "Close. You can see her", deep: 0, at: ["bed", "sofa"], did: "You lay her back and move over her.",
    into: [["Her arms go round your neck.", "I like it when I can see you."]], during: [["Her forehead is against yours.", "Keep looking at me."], ["She wraps her legs around you.", "Closer."], ["She says your name like a question.", ""]] },
  { id: "top", as: "being on top", name: "Her on top", sub: "She sets the pace", deep: 0, lead: true, at: ["bed", "sofa"], did: "You lie back and let her take over.",
    into: [["She climbs over you and takes her time about it.", "Enjoying the view?"], ["She pushes you down with one hand.", "My turn."]], during: [["Her hands are flat on your chest.", "Don't move. I've got this."], ["Her hair falls round both your faces.", "Right there. Oh, right there."], ["She finds the pace she likes and shuts her eyes.", ""]] },
  { id: "lap", as: "being in your lap", name: "In your lap", sub: "Slow, and very close", deep: 0, at: ["bed", "sofa"], did: "You sit up and pull her into your lap.",
    into: [["She settles against you, chest to chest.", "Hello."]], during: [["You barely move. You don't need to.", "I can feel your heart."], ["She holds on round your shoulders and rocks with you.", ""], ["Her mouth is right by your ear.", "I could stay here all night."]] },
  { id: "side", name: "Spooning", sub: "Easy on her", deep: -1, easy: true, at: ["bed", "sofa"], did: "You lie down behind her and pull her back against you.",
    into: [["She fits herself into you.", "Mm. Lazy. I like it."]], during: [["Your arm is round her and your mouth is at her ear.", "Say something nice."], ["She reaches back for your hand.", "We could do this for hours."]] },
  { id: "behind", as: "you behind her", name: "From behind", sub: "She feels more of you", deep: 1, at: ["bed", "sofa", "window", "shower"], did: "You turn her round.",
    into: [["She looks back at you over her shoulder.", "Well? Come here."]], during: [["She grips whatever's nearest.", "Oh, that's... that's a lot of you."], ["She pushes back to meet you.", "Don't hold back."], ["You can't see her face, but you can hear her.", "Yes. Yes. There."]] },
  { id: "edge", as: "being pulled to the edge", name: "Edge of the bed", names: { sofa: "Edge of the sofa", kitchen: "Up on the worktop" }, sub: "You do the work", deep: 1, at: ["bed", "sofa", "kitchen"], did: "You pull her to the edge and stand over her.",
    into: [["She leans back on her hands.", "Oh, so it's like that."]], during: [["You've got her by the hips. She's got nothing to hold but you.", "Like that. Just like that."], ["Her heels press into your back.", "Don't you go anywhere."]] },
  { id: "wall", as: "being picked up", name: "Up against the wall", names: { window: "Up against the glass", shower: "Up against the tiles" }, sub: "You're carrying her", deep: 1, at: ["bed", "window", "shower", "kitchen"], did: "You lift her, and her legs go round you.",
    into: [["She holds on tight and laughs.", "Don't drop me."]], during: [["Her arms are locked round your neck.", "You're not even out of breath."], ["Something falls off a shelf.", "Leave it. Leave it."]] },
  { id: "legs", as: "her legs on your shoulders", name: "Legs on your shoulders", sub: "She feels all of you", deep: 2, at: ["bed"], did: "You lift her legs on to your shoulders.",
    into: [["She lets out a long breath, eyes wide.", "Careful. That's all of you."]], during: [["She can't say much. She says your name.", ""], ["Both her hands are on your arms.", "God. Every bit of you."]] },
  { id: "float", name: "In mid-air", sub: "Null-Gravity Aura", deep: 0, power: true, at: ["bed", "sofa", "window", "shower", "kitchen"], did: "You let go of the ground.",
    into: [["Everything drops away. You're weightless, turning slowly in the dark.", "We're... are we... oh my God."]], during: [["There's nothing to hold on to but you.", "Don't let go of me."], ["Her hair drifts. A pillow floats past.", "I'm never doing it the normal way again."]] },
];
export const TOUCHES = [
  { id: "neck", as: "having her neck kissed", name: "Kiss her neck", did: "You kiss the side of her neck.", lines: [["She tips her head to give you more of it.", "Mm. There."], ["You feel her pulse jump under your mouth.", ""]] },
  { id: "hair", as: "your hands in her hair", name: "Hands in her hair", did: "You run your hands into her hair.", lines: [["Her eyes close.", "Don't stop doing that."], ["She leans into your hand like a cat.", ""]] },
  { id: "hands", as: "holding hands", name: "Hold her hands", did: "You lace your fingers through hers.", lines: [["She squeezes back, hard.", "Stay with me."], ["She looks at your hands, then at you.", ""]] },
  { id: "back", as: "having her back stroked", name: "Stroke her back", did: "You run your fingertips down her back.", lines: [["She shivers all the way down.", "That tickles. Do it again."], ["Her shoulders drop.", ""]] },
  { id: "look", as: "being looked at", name: "Just look at her", did: "You stop for a second and look at her.", lines: [["She goes pink, and doesn't look away.", "What? What is it?"], ["She looks straight back.", "Hi."]] },
  { id: "tease", as: "being teased", name: "Tease her", did: "You almost do what she wants. Almost.", lines: [["She makes a noise of pure frustration.", "You are the worst man alive."], ["She chases you. You don't let her catch you.", "Please. I said please."]] },
];
export const PLACES = [
  { id: "bed", name: "The bed", to: "to the bed", sub: "Soft, and nearly everything works", first: "face", lines: [["You carry her there. She doesn't stop kissing you on the way.", ""], ["She pulls you along by the hand.", "Come on. Quick."]] },
  { id: "sofa", name: "The sofa", to: "to the sofa", sub: "When you can't wait", first: "lap", lines: [["You get as far as the sofa.", "This'll do. This'll do fine."]] },
  { id: "window", name: "By the window", to: "over to the window", sub: "The whole city down there", first: "wall", lines: [["The glass is cold on her back. The city is very bright.", "Somebody's going to see. ...I don't think I care."]] },
  { id: "shower", name: "The shower", to: "into the shower", sub: "Hot water and steam", first: "wall", lines: [["The water's too hot, then it's perfect.", "This is going to ruin my hair."]] },
  { id: "kitchen", name: "The kitchen", to: "into the kitchen", sub: "You nearly made it to bed", first: "edge", lines: [["She sends a chopping board flying.", "We'll tidy up. Later. Much later."]] },
];
// What she loves, in her own words when he asks or she does; and what isn't for her.
export const WANTS = {
  face: "I like seeing your face. That's all it is.", top: "Let me get on top. I like you looking up at me.", lap: "Hold me in your lap. When it's slow like that... yes.", side: "Get behind me and hold me. I'm lazy, I know.", behind: "I like it when you turn me round.",
  edge: "Pull me to the edge of something and don't be polite.", wall: "Pick me up. I love it when you pick me up.", legs: "I like it when I get all of you.", neck: "My neck. Kiss my neck and I'm finished.", hair: "I like your hands in my hair.",
  hands: "Hold my hands. I know it's silly.", back: "Stroke my back. I'll do anything you say.", look: "I like it when you stop and look at me.", tease: "Make me wait. I pretend I hate it.",
};
export const NOTFOR = {
  face: "That one's a bit boring, isn't it?", top: "Not tonight. You do the work.", lap: "I get pins and needles. Something else.", side: "I'd be asleep in a minute. Something else.", behind: "Not that one. I want to see your face.", edge: "It hurts my back. Something else.", wall: "No. I always think you're going to drop me.", legs: "I don't bend like that. Honestly.",
};
// How she talks, whoever she is to him: a few of her own for each moment, in among the rest.
export const WAYS = {
  shy: { kiss: [["She checks your face to see if that was all right.", "Was that... yes?"]], harder: [["She claps a hand over her own mouth.", "Sorry. Was that loud?"]], slower: [["She says it so quietly you nearly miss it.", "I like this best."]], closer: [["She hides against your shoulder.", "Don't look at me. No, do."]], finishHer: [["She laughs, and there are tears in it, the good kind.", "I don't know why I'm crying. Ignore me."]], hold: [["She takes a while to say it.", "I'm really happy. I just wanted to say."]] },
  playful: { kiss: [["She steals your bottom lip and won't give it back.", "Mine now."]], harder: [["She starts laughing and can't stop.", "The lamp. You're going to break the lamp."]], slower: [["She blows in your ear.", "Bored? I can be more distracting than that."]], closer: [["She puts on a very serious voice.", "Permission to come aboard."]], finishHer: [["She holds up one finger, still shaking.", "Nobody speak to me."]], hold: [["She walks two fingers up your chest.", "Out of ten? Be honest. No, don't be."]] },
  bossy: { kiss: [["She turns your face where she wants it.", "Properly."]], harder: [["She gives you a look that's nearly an order.", "I'll say when it's enough."]], slower: [["She holds your chin.", "Who told you to slow down?"]], closer: [["She crooks a finger.", "Now. Not in a minute. Now."]], finishHer: [["She keeps you exactly where you are with one hand.", "I didn't say you could stop."]], hold: [["She lifts your arm and puts it round herself.", "There. Stay."]] },
};
