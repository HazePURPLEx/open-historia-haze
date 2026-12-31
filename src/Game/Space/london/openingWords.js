/*! Open Historia — London: what is thought, said and seen on the way to midnight © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// All words of the opening in one place. (docs/integration/worlds/london-opening.md has the scene moment by moment.)
export const TURNED = "I've decided. No going back now.";
export const TOLD = "Go to London Bridge.";
export const FLAT = [
  { at: [-0.1, -4.2], word: "Look at the robot", says: "It waved once. That was a good day." },
  { at: [0.75, -4.15], word: "Look at the letter", says: "With distinction. There was an empty seat next to Dad." },
  { at: [-1.55, -2.58], word: "Look at the photograph", says: "Mum. She'd have the heating on by now." },
  { at: [-1.43, -2.66], word: "Pick up the watch", says: "Dad's watch. Still going.", ticks: true },
];
export const DOOR = { word: "Go out", says: "It's only a walk." };
export const STREET = { begins: "Everybody is on their way to somebody.", buzzes: "Your phone buzzes.", ignored: "It can wait." };
export const PHOTO = { asks: "Excuse me! Would you take one of us?", word: "Take their picture", shoot: "Press the button", thanks: "Cheers, mate. Happy New Year!", after: "They won't remember who took it." };
export const STRANGER = { asks: "You all right, mate?", word: "\"Yeah.\"", after: "He waited a moment. Then he went on." };
export const BRIDGE = { begins: "They all came to see the sky.", watch: "Dad's watch says two minutes." };
/** Her voicemail, on his old phone: [seconds into it, what she says]. */
export const VOICEMAIL = { title: "Mum, 17 February", lines: [[0, "Hiya love, it's only me. Nothing's wrong."], [4.2, "I know you're in the lab. I just wanted to hear your voice."], [8.8, "They've brought me a tea and it's terrible. Your dad's asleep in the chair with his mouth open."], [14.4, "Have you eaten? Proper food, I mean."], [18.2, "Ring me when you get a minute. Doesn't matter how late, I'm only lying here."], [23.6, "Love you. Bye. Bye, love."]], long: 27 };
/** The three he has been, and he himself: [who, what he says]. */
export const SELVES = [["Warlord", "Foot down. I've lost enough people. I'm not losing you."], ["Architect", "You've worked out how this ends. You've missed one. Let me show you."], ["Paragon", "Please. There are people who are going to love you. I've met them."]];
export const TRUE_SELF = ["This is not our time.", "I'm late. I should have been here when you were born. I can't give them back to you. I can stay.", "Live."];
export const YES = "Yes.";
export const OATH = "I'll make them pay. Him, his company, everyone who shook his hand and looked away.";
export const JAX = { him: "Hello, sir.", her: "Hello, ma'am." };
export const LAST = "This is as far as the scene goes.";
