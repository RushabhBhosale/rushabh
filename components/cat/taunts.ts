import type { Fact, Habit } from "./habits";
import type { Rand } from "./mind";
import { pick } from "./said";

/* What the cat says about the way somebody uses the page. Add, change or delete lines freely.
   Who is talking: a cat. Not clever, very sure of itself, bored, and hungry. It does not know what software is, only that projects turn into fish.
   It teases what people do, never who they are, and it never promises anything about the work, the price or the time.

   A remark is one line from "say", sometimes followed by one from "own", which has to fit every line above it. Nothing else is ever added: a joke about something else sounds like a mistake.
   {n} {s} {m} {what} {part} are filled in with what really happened ({nth}: third, fourth…). {wow} and {sure} are picked from the lists. A line whose detail is missing is left out.
   "again" is for somebody who does it more than once. */
const words = {
  wow: ["Wow", "Bravo", "Amazing", "Incredible", "Stunning", "Impressive", "Lovely", "Great", "Beautiful", "Magnificent"],
  sure: ["Obviously", "Clearly", "Of course", "Totally", "Naturally", "For sure"],
} as Record<string, string[]>;

type Said = { say: string[]; again?: string[]; own?: string[] };

export const taunts: Record<Habit, Said> = {
  /* ───── Scrolling ───── */
  skim: { say: ["{n} screens in one go. {wow}.", "You read all that? {sure}.", "Speed reading. Without the reading.", "The page has words too, you know.", "I saw a blur. Was that my website?", "{n} screens. Zero words. {wow}.", "Are we being chased?", "Slow down. My eyes are round.", "Was there a dog behind you?", "My whiskers bent.", "You missed a very good rectangle.", "{n} screens later: nothing learned.", "Those words were for you.", "In a hurry? The page isn't."], again: ["Zoom. Again. {wow}.", "Another {n} screens. Gone.", "The scroll wheel wants a break.", "At this speed you'll meet yourself."] },
  flick: { say: ["Strong thumb. {wow}.", "{n} screens in one flick.", "That thumb goes to the gym.", "Your thumb reads very fast.", "Flick. Flick. Learned anything?", "I don't have thumbs. Show-off.", "The words are waving at you.", "Easy. I'm holding on back here.", "Was that a swipe or a storm?"], again: ["The thumb is back.", "Another flick. Poor glass.", "{n} more screens. The thumb is hungry."] },
  skipped: { say: ["You skipped {part}. Bold.", "Just like that, past {part}.", "You missed {part}. I sleep there.", "We don't skip {part}. You did.", "Flew over {part}. Like a pigeon.", "{part} waited all day for you.", "Skipped {n} parts. {wow}.", "I guard {part}. Nobody came."] },
  updown: { say: ["Up. Down. Up. I'm seasick.", "Lost something? I didn't eat it.", "Pick a direction. Any direction.", "Up and down. Like my dinner.", "Is this exercise?", "The page isn't an elevator.", "Down again. No, up. Exciting.", "It's the same page both ways.", "I do this with stairs. No reason.", "Are you petting the website?"], again: ["Up, down. The sequel.", "Still looking? What is it?"] },
  back: { say: ["Back at {part}. {nth} time.", "{part} again? Just move in.", "You really like {part}.", "{nth} visit to {part}. Bring snacks.", "Hello again from {part}.", "{part} missed you. I didn't. I did.", "You and {part}. Cute couple.", "Do you have a key to {part}?"], own: ["Rushabh can explain it. I can't.", "Ask him. I only do meow.", "That's called interest. I think."] },
  study: { say: ["You're actually reading {part}. Wow.", "{s} seconds on {part}. A scholar.", "Still at {part}. I respect it.", "Somebody reads. I'll tell the others.", "Good, isn't it? I can't read.", "Deep thoughts at {part}. Mine are shallow.", "Take your time. I have nine lives."], own: ["He'd love to hear about it.", "Questions? Not me. Rushabh."] },
  speedrun: { say: ["Whole page in {s} seconds. {wow}.", "Finished already? Quiz time.", "{s} seconds. New record. Zero facts.", "The end. How was the middle?", "That's all of it. You saw none of it.", "{s} seconds. I blink slower.", "You came, you scrolled, you what?"], own: ["Go up. I'll act surprised.", "The message box is right here, though.", "Skip the page. Just message him."] },
  loop: { say: ["Back at the top. A full circle.", "{n} screens to end up here. {wow}.", "Welcome back. Nothing changed.", "You went all the way and came home.", "Did you forget something? Like a project?", "And we begin again.", "I do this too. Then I forget why."] },

  /* ───── Time ───── */
  idle: { say: ["Asleep? Hey. That's my job.", "No movement. Is it alive?", "You froze. Shall I lick you?", "Staring contest? I never lose.", "I'll just talk to myself, then.", "Are you thinking? It looks hard.", "Blink twice if you need a website.", "Nobody move. Oh. Nobody did.", "So quiet. I can hear my stomach.", "Did you go for fish? Get two."], again: ["You stopped again. Batteries?", "Still. Like a lamp.", "We've been here before."] },
  gone: { say: ["They left. I'm in charge now.", "Two minutes. I'm calling it. Mine.", "Gone. I inherit the website.", "Okay. I'll run the business.", "Nobody's here. I'm dancing.", "Come back. I'll pretend to care.", "If you're getting fish, I forgive you."] },
  alive: { say: ["It moves! {wow}.", "Oh. You're back. I wasn't crying.", "{m} minutes. I grew up without you.", "You're alive. Act normal.", "Finally. Where's my fish?", "{s} seconds. I counted to three. A lot.", "Look who remembered the internet.", "I kept the page warm. With my belly."] },
  time: { say: ["{m} minutes together. We're family now.", "{m} minutes. That's a year in cat.", "Still here? I'm flattered.", "{m} minutes. That's two messages.", "{m} minutes. I've had shorter naps.", "{m} minutes. Rent is fish.", "{m} minutes in. Shall we say project?"] },
  away: { say: ["Oh, back from the other tab?", "Was the other tab nicer? Be honest.", "{s} seconds with another website. Hm.", "Did they have a cat? Thought so.", "You left me for a tab.", "You smell of other websites.", "{m} minutes away. I moved on. Hi.", "Back already? They had no cat.", "I saw nothing. I was asleep."], again: ["{n} times you left. {n} times I forgave.", "In, out, in. You're a cat too.", "That other tab again. Who is it?"] },
  leaving: { say: ["Leaving? You haven't met my bowl.", "The X is up there. I'm down here.", "Going? Take the WhatsApp button.", "Oh. Going up. Say hi to the tabs.", "Wait. You forgot to need software.", "Leaving? We just met.", "Go, then. I'll be hungry. Politely.", "Before you go: got a project?"], again: ["Leaving again? You're bad at it.", "You keep almost going. Me too."] },
  returns: { say: ["You again. I had a feeling.", "Visit number {n}. I'm counting. Badly.", "Back for me? {sure}.", "{nth} visit. You might like us.", "I knew you'd come back. I didn't.", "Welcome back. I changed nothing.", "{nth} visit. That's basically a contract."] },
  known: { say: ["You were looking at {what}. I waited.", "Last time: {what}. I remember. Barely.", "{what}. Still thinking about it? Same.", "You're back. {what}, right?", "I kept {what} warm. I sat on it.", "You liked {what}. I told him.", "{n} days! I grew a whisker.", "{n} days. I ate twice.", "I know you. You left. You're back.", "You came back. For me. Or the software."] },
  late: { say: ["It's {h}. Even I'm asleep.", "{h}? Big ideas come at night.", "Up at {h}. Are you also a cat?", "{h}. The mice are awake too.", "Working at {h}? Let Rushabh do it."] },
  early: { say: ["{h}. Who does this on purpose?", "Morning. I haven't been to bed.", "{h}. Breakfast? For me?", "Up at {h}. The bird side of life."] },
  monday: { say: ["Monday. I know because you sighed.", "Monday. A good day to give work away.", "It's Monday. I'm against it.", "Monday. New week, same bowl."] },
  friday: { say: ["Friday. Hand it to Rushabh. Go home.", "Friday, and you're here. Honoured.", "It's Friday. My weekend started Monday.", "Friday. Start a project, sleep well."] },
  weekend: { say: ["Working on a weekend? {wow}.", "It's the weekend. You chose this. Me.", "Weekend visitor. No hobbies? Same.", "Even my bowl has weekends off."] },

  /* ───── Pointer and keys ───── */
  hover: { say: ["You press it. That's the trick.", "{what} won't bite. I might.", "Buttons like being pressed. I tested.", "Just looking at {what}? Okay.", "It's a button, not a painting.", "Hovering. Like a very shy bee.", "Click it. I dare you. Softly.", "Is {what} food? Then why stare?", "The arrow is there. Now the finger.", "I push things. You try."], again: ["More hovering. The suspense.", "Another button left alone. Sad."] },
  flirt: { say: ["{what} again. Just ask it out.", "{nth} time over {what}. It noticed.", "You and {what}. Will they, won't they?", "You keep visiting that button. Cute.", "{n} times and still no click. {wow}.", "Shall I press it? I have paws."] },
  nearly: { say: ["So close. My stomach heard it.", "It's green. Green means go. I think.", "Press it. He's nicer than me.", "One click. Then I eat. No pressure.", "It opens WhatsApp. Not a trapdoor.", "Go on. You can change the words.", "He replies in words. I reply in fur.", "Button ready. Bowl ready.", "Thinking? I tried that once."] },
  clicks: { say: ["{n} clicks on nothing. {wow}.", "Nothing there. I checked. With my face.", "Clicking air. I do that with birds.", "Did it move? No? Click again.", "You found the empty bit. Congratulations.", "Click click click. Is it a snack?", "That part is just colour.", "The nothing is not responding."], again: ["{n} more clicks. Poor nothing.", "Still nothing. But stronger."] },
  rage: { say: ["{n} clicks. It heard the first one.", "Easy. {what} has feelings.", "Click harder. That always works.", "Is that how you knock on doors?", "It's a button, not a drum.", "The button said ow."] },
  wiggle: { say: ["What is it doing? I want it.", "Wiggle. I won't chase. I will.", "Is the mouse okay?", "Stop. My eyes are only two.", "Are you cleaning the screen?", "That's a bug. I'll eat it.", "If that's a mouse, I'm interested."], again: ["The mouse is ill again.", "Again with the wiggle. I'm weak."] },
  select: { say: ["{n} words selected. Taking them home?", "You coloured in {n} words. Pretty.", "Highlighting. Like a student. {wow}.", "Is that part blue now? I broke it.", "{n} words. Chew them slowly.", "Selecting text. A classic hobby."], again: ["More blue words. You artist."] },
  copy: { say: ["Copying? I saw. I'll take one fish.", "Copy that. Get it? I don't.", "{n} words, stolen. Very quiet. {wow}.", "Copy me too. Two cats. Good idea.", "Paste it to Rushabh. He'll like it."], again: ["More copying. Get a bag."] },
  right: { say: ["Right click. A person of secrets.", "Looking under the page? I hide there.", "The other button! {wow}.", "Inspecting? I'm clean. I licked.", "That menu has no fish. I checked."], again: ["Right click again. Still no fish."] },
  find: { say: ["Searching? Try the word cat.", "Lost a word? I may have eaten it.", "I look for things too. Mostly flies.", "Find: project. There. Contact. Bottom."] },
  dev: { say: ["Oh, a developer. Act natural.", "Looking inside? Nice, right?", "Close it. I sleep in there.", "If you find a bug, it's my lunch.", "A colleague. I sit on keyboards."] },
  resize: { say: ["Big page. Small page. Big page.", "Stop squeezing my house.", "Yes, it fits. He thought of that.", "I had just sat down.", "Is this an accordion?"], again: ["Squeeze it again. I dare you."] },

  /* ───── What is on the page ───── */
  question: { say: ["Good question. I also don't know.", "Open it. Maybe there's fish.", "I was going to ask that. No.", "The answer is yes. What was it?", "Reading answers. {wow}. Adult.", "Ask me next. The answer is fish."] },
  faq: { say: ["{n} questions. Just ask him.", "Question {n}. Is this an exam?", "{n} opened. You're thorough. I'm tired.", "So many questions. He has a phone.", "At {n} questions you get to meet him."] },
  peekq: { say: ["Open. Shut. Good chat.", "You read that? In one blink? {sure}.", "Did it say something rude?", "That answer worked hard."] },
  compare: { say: ["Before. After. I prefer the middle.", "Before: a drawing. After: a shop.", "Slide it. I want to pounce it.", "Before Rushabh. After Rushabh.", "I could draw that. With mud."] },
  slider: { say: ["Left. Right. Left. I'm asleep.", "{n} swings. It's not a swing.", "You're enjoying that. Admit it.", "It slides. It still slides. {wow}.", "Stop. My head follows it."] },
  next: { say: ["Next. The last one's crying.", "Next! I liked that one. It was warm.", "Another one. Any with fish in it?", "Next? That was quick."] },
  carousel: { say: ["Next, next, next. Shopping?", "Looking for yours? Not yet.", "Round {n}. I'm dizzy and fat.", "Nice list. It has room for yours.", "You keep pressing. I keep watching."] },
  kind: { say: ["A {what}? Do you sell fish?", "Oh, a {what}. I'd nap there.", "A {what} needs a website.", "{what}. Good. I know what that is. No.", "A {what}! He builds, you sell, I eat."], own: ["Scroll down and tell him.", "Is there a box in it?", "Do cats get in free?"] },
  kinds: { say: ["{n} businesses? Give him all.", "A {what} now? You change fast.", "First that, now a {what}. Busy person.", "You run a lot. A fish shop too?"] },
  named: { say: ["{what}. Good name. Needs more cat.", "{what}? I'd shop there.", "{what}. I said it out loud. Meow.", "{what}. Sounds like it needs a website.", "{what}. Nice. Mine is Cat. Simple."], own: ["Rushabh should meet {what}.", "I'd put it on a box. And sit in it."] },
  pick: { say: ["You want {what}. I want lunch. Deal.", "{what}. Good. I know nothing about it.", "Ticked {what}. My bowl felt that.", "{what}? He does that. I watch.", "Oh, {what}. Now press the green one."] },
  greedy: { say: ["{n} things! I love you.", "{n} ticks. That's {n} fish. I think.", "Keep ticking. I'm getting fatter.", "{n} boxes. I love boxes."] },
  everything: { say: ["Everything? I need a bigger bowl.", "All {n}. I may cry. Of fish.", "You ticked it all. {wow}. No notes.", "All the boxes! I live in boxes!"] },
  untick: { say: ["No {what}? My bowl got lighter.", "You took {what} back. I felt that.", "Untick. There goes a small fish.", "Fine. No {what}. I'll eat less. Ha."] },
  soon: { say: ["Soon? Soon! I'll get my bowl.", "Soon is my favourite time to eat.", "Soon. A person of action. {wow}."] },
  months: { say: ["A month or two. I'll chew slowly.", "Months. How many naps is that?", "No rush. I'll just be thin. Later."] },
  deciding: { say: ["Still deciding. Same. About everything.", "Take your time. Or ask him.", "Deciding is hard. I know. Doors."] },
  chat: { say: ["That one knows things. I know fish.", "Ask it about me. Go on.", "It answers. I just look nice.", "Talking to the clever one. Fine."] },

  /* ───── The cat itself ───── */
  misses: { say: ["{n} misses. The page is winning.", "Missed {n} times. I was sitting down.", "{n} tries. {wow}. Not good. But wow.", "That's {n}. I can only count to three.", "Missed again. The air is fine, though.", "Want a clue? I'm the black one.", "Your mouse needs a cat. Oh wait.", "Close! No. Not close. Sorry."] },
  catches: { say: ["Caught {n} times. I have no plan.", "{n} catches. I should run. Later.", "Got me. {nth} time. I'm not clever.", "Again. Fine. I'm more of a sitter."] },
  pets: { say: ["{n} strokes. I still don't work for you.", "{n} pats. Don't stop.", "That's {n}. My brain has left.", "I forgot my name. It's Cat.", "One hand pets. One messages him."] },
  pokes: { say: ["{n} pokes. I'm not a button. I think.", "Poke {n}. Nothing opened. Strange, no?", "Poke the WhatsApp button. It works.", "I'm full of fur. Not links."] },
  lifts: { say: ["Lift number {n}. I'm luggage.", "Do I look like a bag?", "Up we go. Trip {n}. No snacks. Again.", "I have legs. Four. I counted. Three."] },
  throws: { say: ["Thrown {n} times. I liked one.", "Flight {n}. No meal on this one either.", "{n} throws. Tell me I'm a bird."] },
  ignored: { say: ["{s} seconds and not one pat. Noted.", "There's a cat here. Just saying.", "You read the page. With me here.", "No pats? Fine. I'll take a project.", "I've been cute for {s} seconds. Hello?", "Touch the cat. It's the best button."] },
  favourite: { say: ["This one. You like this one.", "{what}. You've been staring. Me too.", "You like this one. I'll guard it.", "Good taste. It's warm here too.", "He made this one. He can make yours.", "{what}? I sleep here now."] },
  report: { say: ["{a} screens, {b} clicks, no fish.", "{b} clicks. No project. Hm.", "{b} clicks. None fed me. Interesting.", "{a} screens, {c} pats, zero tuna.", "I counted {b} clicks. I counted wrong. Still."], own: ["Overall: hungry.", "Grade: B. For bowl.", "There's still time. And a button."] },
};

/* Now and then it tries to get Rushabh a project. It has understood one thing about business: it is where fish comes from. By part of the page; "any" fits everywhere. */
export const pitches: Record<string, string[]> = {
  any: ["Rushabh makes software. I make crumbs.", "Give him a project. Fill my bowl.", "You need an app. I need lunch.", "Hire him. I'm only hungry, not biased.", "He codes. I eat. You're missing.", "My salary is fish. It's up to you.", "I'm head of sales. I sit.", "Not begging. Just staring. At work.", "Any projects? Regards, Cat.", "As per my last meow: projects?", "You haven't hired him yet. Odd.", "Got an idea? He has thumbs.", "What's software? Buy some.", "Project first. Then fish. Rules.", "He builds things. Good things. I sat on them.", "Your idea. His code. My tuna.", "I don't get apps. Get one.", "Bring work. I'll bring me."],
  hero: ["That's Rushabh. He codes.", "Him: software. Me: this.", "A developer and a cat. Hire one."],
  services: ["Pick one. My bowl isn't fussy.", "Is an app food? Get one anyway.", "One of each, please."],
  benefits: ["You talk to him. Not to me. Sadly.", "One developer. One cat. Enough."],
  work: ["He made these. I sat near them.", "There's room for yours here.", "Yours next? I'd sit on it."],
  scene: ["So many layers. Is it cake?", "Software inside. I expected mice."],
  process: ["Step one: say hello.", "First you. Then him. Then tuna."],
  questions: ["Still wondering? Ask him.", "He has answers. I have fur."],
  contact: ["Tick a box. Feed a cat.", "This is where I get fed. Maybe.", "One message. I'll sit here. Nicely.", "It writes itself. Just press."],
};
/* For somebody who stays in one place: where to go next. By the part they have not seen yet. */
export const nudges: Record<string, string[]> = {
  work: ["Don't just sit. See his projects.", "Go see his projects. I'll wait.", "His projects are down there. Go.", "Psst. Projects. Below. Shoo.", "Staring at me? Look at his work.", "He made nice things. Go look.", "Scroll. There are projects. And naps."],
  services: ["See what he does. It's not naps.", "Go down. See what he makes.", "He makes websites. Go look.", "Websites, apps. That way. Down.", "You sit. He builds. Go see."],
  process: ["See how he works. I sleep there.", "How does he do it? Scroll. Steps.", "He has steps. I have paws. Go see.", "Go see how he does it."],
  benefits: ["Why him? It's written. Down there.", "Go read why him. I can't read."],
  questions: ["Got questions? There's a list. Down.", "Answers live near the bottom. Go."],
  contact: ["The end is near. Say hello there.", "Go to the end. Say hi to him.", "He likes a hello. Down there.", "The green button is lonely. Go.", "Message him. I'll watch. Down there."],
};
/** Its job, on a name badge. Once per visit. */
export const titles = ["Head of Sitting", "Senior Nap Engineer", "Chief Fish Officer", "Keyboard Tester (by sitting)", "Vice President of Staring", "Bug Eater, Full Time", "Manager. Of what? Unclear.", "Head of Sales. And Fish.", "Regional Box Inspector", "Intern. Mostly asleep.", "Director of Doing Nothing", "Quality Control. I lick things.", "Mouse Department"];

/* ───── Putting it together ───── */
const NTH = ["zeroth", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth"];
const nth = (n: number) => NTH[n] ?? `${n}${n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th"}`;
const big = (t: string) => t.replace(/(^|[.!?…] )(“?[a-z])/g, (m) => m.toUpperCase());
const ONE = /\b1 (click|pat|screen|minute|second|day)s\b/g;

export function createTaunter(rand: Rand, most = 48) {
  const chance = (p: number) => rand() < p, any = (list: string[]) => list[(rand() * list.length) | 0], take = (list: readonly string[], fits?: (l: string) => boolean) => pick(rand, list, fits);
  const times = new Map<Habit, number>(); let sold = false;
  return {
    /** Empty when it has nothing new to say about it */
    taunt(habit: Habit, fact: Fact = {}) {
      const t = taunts[habit], before = times.get(habit) ?? 0; times.set(habit, before + 1);
      const facts: Record<string, string | undefined> = { nth: fact.n ? nth(fact.n) : undefined }; for (const [k, v] of Object.entries(fact)) if (v != null) facts[k] = String(v);
      const known = (l: string) => [...l.matchAll(/\{(\w+)\}/g)].every(([, k]) => words[k] || facts[k] != null), fill = (l: string) => l.replace(/\{(\w+)\}/g, (_, k) => (words[k] ? any(words[k]) : facts[k]!)).replace(/\b([Aa]) (?=[aeiou])/g, "$1n ").replace(ONE, "1 $1");
      const text = fill((before && t.again && chance(0.55) && take(t.again, known)) || take(t.say, known)); if (!text) return "";
      const own = t.own && chance(0.45) ? fill(take(t.own, (l) => known(l) && text.length + fill(l).length < most)) : ""; return big(own ? `${text} ${own}` : text);
    },
    pitch(part: string) { return (pitches[part] && chance(0.6) && take(pitches[part])) || take(pitches.any); },
    title() { return take(titles); },
    nudge(part: string) { return take(nudges[part] ?? nudges.work); },
    /** Somebody wrote to him: it stops selling */
    stop() { sold = true; }, get sold() { return sold; },
  };
}
