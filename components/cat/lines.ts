import type { Rand } from "./mind";
import { pick } from "./said";

/* Everything the cat can say. Add, change or delete lines freely: short ones work best (about 30 letters at most).
   Every line is used before one comes back, also after a reload (said.ts). */
export const lines = {
  /* On its own, when nothing happens */
  idle: ["I'm not lazy. I'm buffering.", "Found a bug. Ate it.", "I work here. This is it.", "What's a website? I live in one.", "I forgot what I was doing.", "Is it dinner? How about now?", "I sat on code. It still works.", "I'm thinking. No. Gone.", "Big plans today. Sit.", "I licked the homepage.", "Nice cursor. Is it food?", "I had a thought. It left.", "I'm on a break. Since birth.", "Meeting at three. With a wall.", "I guard this pixel.", "My job? Cat.", "Everything here is mine. Ask him.", "I pressed something. It's fine."],
  
  /* Arriving in a part of the page, once each */
  hero: ["Oh. A human. Act natural.", "Hi. I came with the website."], services: ["He does these. I do naps.", "No fish shop? Bold."], benefits: ["Reason one: me. I think."], work: ["I helped. I sat on the keys.", "He made these. I was warm."], scene: ["Five layers. Like a sandwich."], process: ["Steps. I know stairs."], questions: ["Ask me. I know fish."], contact: ["Say hello. He likes that.", "Write something. I'll nod."],
  /* Exploring */
  inspect: ["Sniff. Not fish.", "Smells like website.", "Fascinating. A rectangle.", "Yes. This is a thing."], push: ["It's glued. How rude.", "Ten out of ten. Won't budge.", "Fine. Stay there, then."], letters: ["I'm reading. With feet.", "Big letters. Small cat."], headline: ["I sat. It's better now.", "Read around me."], climb: ["Up. Why? Up.", "I climb. Then I regret."],
  peek: ["You saw nothing.", "Totally invisible. Obviously.", "I was never here."], ambush: ["Boo. Terrifying, I know.", "Gotcha. Shocking, right?", "Surprise. I'm still here."], zoom: ["Very important sprint!", "No reason. Bye!"], nap: ["Big day. Did nothing.", "Wake me for the applause.", "In a meeting. Eyes closed."],
  loose: ["It was like that.", "It fell. Alone. Strange.", "Oops. Spelling."], mended: ["Fixed it. I'm a developer now.", "Good as new. Ish."], stuck: ["Up was easy. Down is new.", "I live here now.", "I forgot about down."], lift_me: ["No rush. Just stuck.", "Any day now. Pick me up."], unstuck: ["Never needed you. Obviously.", "I was enjoying the view."], rescued: ["Took a hero. You'll do.", "I had it. But thanks.", "Fine. You're my human now."],
  /* Moving */
  land: ["I landed. Did you see? Look.", "Feet first. Usually.", "Easy. I closed my eyes."], hard: ["Ow. On purpose.", "The floor is still there.", "Nailed it. With my face.", "I meant to do that.", "Who put the ground there?"], edge: ["Just hanging out. Literally.", "This is fine."], slip: ["Smooth. Very smooth.", "Who moved the page? Honestly."],
  tired: ["Exercise. What a great idea.", "I'm a cat, not a cheetah.", "And that was my cardio."], ahead: ["Oh, you made it. Finally.", "I've been here for ages.", "No hurry. I only ran."], hurry: ["Sure. Leave the cat.", "Short legs. Thanks for asking.", "Oh, we're speed-reading?"],
  /* You and the cat */
  stroke: ["Acceptable.", "Left a bit. No, my left.", "Finally, some service.", "You may continue.", "Purr. Don't tell anyone."], friend: ["You're okay. Bring a project.", "I like you. Hire him.", "You're my favourite. Today."], belly: ["Belly. Totally not a trap.", "Go on. What could go wrong?"],
  annoyed: ["Oh good. Poking.", "Yes, I'm a button. Clearly.", "Do you mind?", "Charming."], tail: ["That's attached, you know.", "The tail. How original."], woken: ["Oh good. I was only sleeping.", "Five more hours.", "This had better be fish."],
  angry: ["Wonderful. I'm furious.", "I'll be writing a review.", "We're on a break."], dodge: ["So close. Not really.", "Nope.", "Nice try. Adorable.", "Was that your fast one?", "Oh no. You missed."], taunt: ["I'll wait. Take a nap.", "Shall I slow down for you?", "I'm not even running.", "Good effort. Wrong place."], win: ["Congratulations. It's a cat."], again: ["I let you. Obviously.", "Lucky. Very lucky.", "Wow. Twice. Tell everyone.", "Fine. That one counts."], truce: ["Fine. I forgive you. Ish.", "Truce. I'm very generous."], refuse: ["I'd love to. No.", "My people will call you."],
  near: ["Is that a mouse? Asking for me.", "You're close. I like it. I don't.", "Oh, it moves."], bait: ["Bet you can't. No pressure.", "Catch me. Or don't. Do.", "I'm right here. Just saying."], ignore: ["I don't see you. Obviously.", "Busy. Doing nothing."],
  come: ["Fine. Coming. Happy?", "You called, your majesty?", "This better be food.", "I was coming anyway."], arrived: ["I came all this way. And?", "Here I am. Try to stay calm.", "And the fish is where?"], startle: ["Oh, lovely. My heart.", "Warn a cat, maybe?", "One life down. Thanks."],
  hunt: ["Hold still. It's only polite.", "I let it go. On purpose.", "Come back. I just want to talk."], lift: ["Oh, we're flying now. Great.", "Did I ask? I did not.", "This is not dignified.", "Lovely view. Put me down."], shake: ["I'm a cat, not a cocktail.", "Yes. Shake it. That helps."], thrown: ["Rude! Again!", "I believe I can fl... no."], put: ["Such luxury. Two stars.", "I'll walk from here. Thanks."],
  
  reads: ["Ooh, words. Go on.", "I'm reading. Which way is up?", "Good. Now add fish."], cheer: ["You pressed it! I love you.", "Sent? Fish is coming!", "Good human. Best human.", "A client! Is that a fish?", "You did it. I helped. I sat."], after: ["So? Did you tell him about me?", "Is the fish on its way?"], point: ["This one. It's green.", "Press this. Feed me. Professionally.", "Psst. Green button."],
} as const;
export type Topic = keyof typeof lines;
/** Empty when every line about it was said a moment ago */
export const talker = (rand: Rand) => (topic: Topic) => pick(rand, lines[topic]);
