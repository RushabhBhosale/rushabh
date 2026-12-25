/* Everything the cat can say. Add, change or delete lines freely: short ones work best (about 30 letters at most).
   Each list is used up in a random order before a line comes back. */
export const lines = {
  /* On its own, when nothing happens */
  idle: ["Works on my machine.", "Found a bug. Ate it.", "I'm not lazy. I'm buffering.", "Is it dinner yet?", "Don't mind me.", "I knocked over a semicolon.", "404: mouse not found.", "I only work for fish.", "Still reading? Good.", "I'm the senior cat here.", "Undo. Undo. Undo.", "This spot is mine now.", "Have you tried a nap?", "I push to prod. Off tables.", "Nice cursor. Can I have it?"],
  late: ["Up late too?", "Night shift. My favourite."], early: ["Coffee first.", "Too early for scrolling."],
  /* Arriving in a part of the page, once each */
  hero: ["Hi. I live here.", "Oh! A visitor."], services: ["Pick one. I pick the box.", "I'd open a fish shop."], benefits: ["No middlemen. Only a cat."], work: ["I sat on every keyboard.", "My paw prints are in there."], scene: ["Five layers. Five nap spots."], process: ["Step six: feed the cat."], questions: ["Ask me. I only know fish."], contact: ["Say hello!", "Go on, write something."],
  /* Moving */
  land: ["Easy.", "Did you see that?", "Nailed it.", "Ten out of ten."], hard: ["Oof.", "I meant to do that.", "You saw nothing.", "Gravity again.", "Ow. Fine."], caught: ["Hang on. Literally.", "Got it! Nearly.", "Help. No, don't look."], slip: ["Whoops.", "Who moved the page?"],
  fast: ["Slow down!", "Are we late?", "Wait for me!", "I have short legs!"], tired: ["Phew!", "Need... a minute.", "I'm a cat, not a cheetah."], rested: ["Okay. Again.", "Ready."], back: ["Forgot something?", "Up again? Fine."],
  /* You and the cat */
  stroke: ["Purrr", "Left a bit.", "Yes, there.", "You may continue.", "Purrrrrr"], enough: ["Enough!", "Okay, stop.", "That's plenty."], woken: ["Hmph.", "Five more minutes.", "I was debugging. In a dream."],
  come: ["Coming!", "What is it?", "On my way.", "This better be food."], arrived: ["You called?", "Here I am.", "So? Where's the fish?"], startle: ["Hey!", "Eek!", "Careful!"],
  hunt: ["Mine!", "Almost had it.", "Hold still!", "Come back, mouse!"], lift: ["Put me down.", "Excuse me?", "I can see my house!", "This is not dignified."], shake: ["I'm getting dizzy!", "Stop. Shaking. Me."], thrown: ["Wheee!", "Again! No. Wait. Again!"], put: ["Thank you.", "I'll walk from here."],
  welcome: ["You came back!", "I kept your seat warm."],
  /* When something on the page is used */
  kind: ["Good choice.", "Do they sell fish?", "Ooh, do that one."], name: ["Good name!", "I'd shop there."], compare: ["Smooth.", "Before. After. Before."], next: ["Next!", "Ooh, that one."], question: ["Good question.", "I was going to ask that."], need: ["Great taste.", "Tick them all!"], hoverSend: ["Go on, press it.", "It doesn't bite. I do."], hoverWork: ["Click it. I dare you."], chat: ["That one knows more than me."],
} as const;
export type Topic = keyof typeof lines;
const left = new Map<Topic, string[]>();
export const line = (topic: Topic) => { let l = left.get(topic); if (!l?.length) left.set(topic, (l = [...lines[topic]])); return l.splice((Math.random() * l.length) | 0, 1)[0]; };
