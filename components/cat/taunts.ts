import type { Fact } from "./habits";

// Keys come from visible page labels. If a label changes, use the general
// lines for that action rather than guessing from the control's position.
const specific: Record<string, Record<string, string[]>> = {
  kind: {
    bakery: ["I can knead.", "Save me the warm tray.", "Paws washed. Mostly.", "I'll mind the dough.", "A loaf? That's my shape.", "I make biscuits too.", "Smells like butter.", "I'll sit by the oven.", "Tiny chef reporting.", "Is that flour on my nose?", "I know a good loaf pose.", "One croissant-sized nap."],
    clinic: ["Is this the vet?", "Hide the carrier.", "No thermometers, please.", "My ears are fine.", "I know that waiting room.", "I'll be under the chair.", "Are we just visiting?", "I can hear your heartbeat.", "Nine lives. Routine check.", "Paws off my paws.", "I brought my purr.", "Tell them I weigh nothing."],
    gym: ["Watch this stretch.", "I do the cat stretch.", "One rep. Long rest.", "Do zoomies count?", "I warm up for naps.", "The mat is mine.", "Cardio at 3 a.m.", "My spotter has whiskers.", "Tail curls count.", "I climb curtains.", "I'm here for the foam roller.", "I'll guard the towels."],
    shop: ["Keep the box.", "I fit in the parcel.", "Paper bag, please.", "I'll watch the till.", "Any empty shelves?", "Put me in the window.", "Save the packing paper.", "Can I keep the ribbon?", "One bag of crinkles.", "I'll check the stockroom.", "Is that a hanging tag?", "I heard a bag rustle."],
  },
  question: {
    "What can you build for me?": ["A cat flap, maybe?", "I vote for more windows.", "Can he build a sunbeam?", "I like things with tabs.", "Ask for a mouse hole.", "I'd like a taller shelf.", "Does a box count?", "Can it have a cat door?"],
    "How much will my project cost?": ["I count in sardines.", "My budget is two treats.", "I charge by the purr.", "How many tins is that?", "My paws can't do sums.", "I'll let him count.", "My fee is chin rubs.", "I know the price of tuna."],
    "How long will it take?": ["How many naps is that?", "I measure time in meals.", "Is that before dinner?", "Wake me when it's ready.", "My watch says nap.", "Long enough for a stretch?", "I can wait. Curled up.", "Count me in for the naps."],
    "Who owns the code?": ["I own the keyboard.", "The box is mine, though.", "I claim the warm laptop.", "I just own this spot.", "I left paw prints in it.", "I keep the mouse.", "Can I have the cables?", "My only claim is the chair."],
    "Can you improve my existing website or app?": ["Keep the warm bits.", "I shed. He tidies.", "I know a good scratch.", "New coat, same whiskers.", "Like grooming, then?", "I can spot loose threads.", "I'll check the corners.", "I'd start with the fur."],
    "Do you work with clients outside India?": ["I travel by windowsill.", "Different sunbeams abroad?", "What time is dinner there?", "I fit in a carry-on.", "Do their birds sound funny?", "Send me a postcard.", "I follow the sun too.", "Is it nap time there?"],
  },
  project: {
    "HR platform": ["I clocked in for a nap.", "Is there paw leave?", "I work the night shift.", "My timesheet says sleep.", "Present. Under the desk.", "Put me on the tuna payroll.", "I attend from the windowsill.", "My review says curious.", "Does purring count as work?", "I'm here for the leave form."],
    "Rajesh Renewed": ["Secondhand laptop. Warm?", "More keyboards to nap on.", "I'll take the laptop box.", "That laptop needs fur.", "I like a warm checkout.", "Refurbished sunbed.", "Do they ship in boxes?", "I'll test the space bar.", "So many keys to sit on.", "A whole shop of heated beds."],
    AnimeSparks: ["Do they draw cats?", "I watch the moving bits.", "I can do those big eyes.", "One more episode?", "I read over his shoulder.", "Find the one with whiskers.", "I'm ready for my close-up.", "I like a good chase scene.", "My ears belong in a comic.", "I can pose for the cover."],
    Healthnovo: ["A doctor on a screen?", "No carrier for video calls?", "I'll sit in on the call.", "Can they hear me purr?", "Is the vet in there?", "I'll check the camera.", "Show them my good ear.", "A checkup from the sofa.", "I can wave a paw on video.", "Can I hide off camera?"],
    Wayfare: ["Window seat, please.", "Pack my blanket.", "Plan a stop for birds.", "Is the hotel sunny?", "I navigate by smell.", "Leave room in the suitcase.", "Any fish markets nearby?", "I call the map.", "Is it far from my bowl?", "I'll nap on the itinerary."],
    ActiveX: ["Keep me off the scales.", "It's all winter fluff.", "Does it weigh whiskers?", "I refuse to stand still.", "Count my tail separately.", "I weigh less after a nap.", "I see a scale. I'll pass.", "The fluff skews the reading.", "Four paws on that thing?", "Weigh me before lunch."],
  },
  pick: {
    website: ["A site with sunny spots?", "I like a wide homepage.", "Save me a corner online.", "I'll sit on the header.", "New site. New perches.", "I can test the mouse.", "I know my way round a page.", "A new place to scroll."],
    "mobile app": ["A pocket-sized perch.", "Can I swipe with a paw?", "That fits in your paw.", "Pocket cat, perhaps?", "Make room for tiny paws.", "I can test the taps.", "I watch phones charge.", "I know a good swipe."],
    "business software": ["I can supervise the desk.", "I'll file the paper bags.", "Office cat available.", "I'm good with keyboards.", "Put naps on the schedule.", "I can sort the boxes.", "Do I get a desk?", "I'll guard the mouse."],
    "web application": ["I can open extra tabs.", "Another tab to sit on.", "I'll test it with my nose.", "I live in a browser too.", "I've got the mouse covered.", "Save me a login.", "I can help with the cursor.", "I know where the keys are."],
    "seo and speed": ["I do fast.", "Find me if you can.", "Zoomies for websites?", "I know a shortcut.", "I can sniff things out.", "I search under sofas.", "Search and sprint. Got it.", "I'll race the page."],
    automation: ["Automatic feeder?", "Can it open tins?", "Automate breakfast next.", "More time for naps.", "Will it refill my bowl?", "Set it to purr.", "Can it work the cat flap?", "Teach it to throw string."],
  },
  when: {
    soon: ["Ears up. Soon!", "I've got my paws ready.", "I'll finish this nap fast.", "Soon as in breakfast?", "I'm already stretching.", "Quick little head start.", "Let me wake him.", "I'll get off the keyboard."],
    "in a month or two": ["A whole month of naps.", "Time to grow a whisker.", "I can wait on the sill.", "Two molts, give or take.", "Plenty of naps till then.", "I'll save your spot.", "I'll watch the calendar.", "I can pace myself."],
    "still deciding": ["Like me with doors.", "In or out? I know.", "Take a thinking nap.", "I'll sit with you.", "No hurry. I'm comfy.", "I sniff things first too.", "I'll keep the spot warm.", "Sometimes I circle twice."],
  },
  hover: {
    "View my work": ["His work is down there.", "I'll come look too.", "I know those projects.", "Want a tour of my perches?", "I helped with the keys.", "I can show you my favorite."],
    "Next project": ["Another one that way.", "My eyes are ready.", "I like it when they slide.", "I can see the next edge.", "Going right?", "I'll watch for movement."],
    "Previous project": ["Back one?", "Something worth a second sniff?", "I remember that ledge.", "Looking back?", "I can retrace my paws.", "Going left?"],
    "Send on WhatsApp": ["A message for Rushabh?", "I can add a meow.", "I hear his phone from here.", "I like the little ping.", "My paws are off the phone.", "I won't sit on send."],
    "Send by email": ["A letter for Rushabh?", "I like envelopes.", "Can I stamp it?", "I can sign with a paw.", "I won't lick the stamp.", "I fit in the inbox."],
  },
};

export const reactions = {
  skim: ["My whiskers went flat.", "I saw {n} screens go by.", "Hold on to your fur.", "That was a tall jump.", "Good thing I have claws.", "A breeze indoors!", "I tucked my ears in.", "The floor ran away.", "I counted {n} screens.", "Did a bird just go past?", "My fur's pointing up.", "I felt that in my paws.", "Fast paws down the stairs.", "I nearly lost a whisker.", "All four paws still here.", "I just caught up.", "That ruffled my coat.", "I blinked and we were here."],
  up: ["Back up the curtains.", "Going uphill!", "I'm good at climbing.", "Up we go.", "I remember that smell.", "I like the high shelves.", "Back up {n} screens.", "I can climb faster.", "Claws out for the climb.", "The view's better up here.", "Somebody moved the stairs.", "Back to the high shelf."],
  updown: ["Was that a feather?", "I do that on the stairs.", "Up, down. Tail agrees.", "Are we chasing something?", "Can I bat at it?", "I'm following the bounce.", "My ears can't decide.", "Which way did it go?", "I lost the trail.", "A very tall scratching post."],
  slider: ["Left. Right. Pounce?", "I can catch that line.", "That stripe is teasing me.", "Let me have one swipe.", "It's like string.", "My head goes with it.", "Again. Slower.", "A moving seam!", "I could watch this all day.", "Back and forth. Like my tail.", "I've got my eye on it.", "Just one little swat."],
  sketch: ["Pencil side!", "I can smell the paper.", "I like those pencil marks.", "The drawing came out.", "I could add paw prints.", "Save a sheet for me.", "Can I chew the pencil?", "I'll sit on the sketch.", "A shop drawn in lines.", "I see the rough edges.", "Tracing with my nose.", "Is that graphite on my paw?"],
  store: ["There's the shop.", "The shelves filled up.", "The laptops came out!", "That side has the boxes.", "I see the finished store.", "Found the warm keyboards.", "Those keys look comfy.", "I like the shiny side.", "An entire laptop shop.", "The drawing grew colors.", "Those look warm enough.", "Is the shipping box included?"],
  compare: ["One paw on each side.", "The seam moves!", "Two shops in one.", "Where the pencil meets glass.", "Half a whisker to the left.", "Can I peek under the sketch?", "They're the same shop!", "I see both versions.", "Paper on the left.", "My nose fits in the middle.", "I could balance on that line.", "I like both sides."],
  kind: ["New shop smell.", "The little screens changed.", "I saw that change.", "New places to sit.", "The windows look different.", "Look at all those screens."],
  named: ["A name for the door.", "I see it on the signs.", "You named the place!", "I'll sniff the new sign.", "New name on the windows.", "I saw those letters change.", "A name of its own.", "The signs match now.", "I'll guard the nameplate.", "I'd sign with a paw."],
  question: ["A secret flap!", "What's under there?", "One ear on the answer.", "I like things that open.", "I heard a question.", "Can I peek in?"],
  reopen: ["Second sniff?", "I check doors twice too.", "That flap again!", "Still in there?", "Let's read it again.", "Another look inside.", "Same hiding spot.", "I remember this one.", "Checking under it again?", "I knew you'd open it again."],
  close: ["Shut like a cat flap.", "There goes my hiding spot.", "The words tucked in.", "I heard it close.", "Folded up neatly.", "Mind my tail.", "All tucked away.", "That flap's shut.", "Gone like a mouse.", "I liked that little door."],
  project: ["There's {what}.", "A fresh perch.", "I see {what}.", "Let's inspect {what}.", "New view!", "That one slid right in."],
  revisit: ["Back to {what}?", "I know this one.", "Left my scent on this one.", "I kept {what} warm.", "{what} again. Good spot.", "I know this ledge.", "Another sniff of {what}.", "Back on familiar ground.", "Hello again, {what}.", "I remember these edges."],
  favourite: ["Want to sit here a while?", "I'll settle by {what}.", "You picked a good view.", "I'm watching {what} too.", "Room for two here.", "I'll curl up here.", "A good place to pause.", "I see why you stopped."],
  hover: ["Your mouse went still.", "We're both watching it.", "A tiny arrow at rest.", "I'll wait for it to twitch.", "My nose points there too.", "I can almost reach it.", "Paw poised.", "Is your mouse asleep?"],
  clicks: ["I heard three taps.", "Knocking?", "Tap tap tap.", "Are you calling me?", "I know that sound.", "Little paw steps.", "I hear you.", "Who's tapping?", "Is there a bug there?", "Show me what moved."],
  when: ["I'll check my nap schedule.", "I saw the timing change.", "I'll watch the clock.", "I tell time by the sun."],
  pick: ["A new line in the note.", "I saw that tick.", "I'll underline it with my tail.", "That went in the message.", "I see what you picked.", "One more little mark."],
  untick: ["A little less ink.", "Out comes that one.", "Tucked that one away.", "I saw the tick vanish.", "Saving that for later?", "That box is empty again.", "I can sit in the empty box.", "One less paw print.", "A shorter note.", "I saw that change."],
  bundle: ["{n} boxes. Which one fits me?", "I counted {n} ticks.", "Your note is growing.", "That's {n} things to sniff.", "A little pile of ideas.", "Room for one more paw?", "I like a full list.", "That's a lot of boxes."],
  everything: ["Every box!", "A whole litter of ticks.", "All {n} picked.", "You filled every box.", "A complete set.", "No empty boxes for me?", "I like a full house.", "All {n}. Both paws full."],
  idle: ["A quiet minute.", "I can hear my own purr.", "The dust is moving.", "Was that a bird?", "My paws are getting warm.", "We could nap here.", "I like the quiet.", "Just us and the dust.", "I heard a tiny something.", "One eye open.", "I'll take first watch.", "I found a still spot."],
  misses: ["Whisker close.", "My paws were quicker.", "I went that way.", "Try the other paw.", "You almost had my tail.", "Another narrow escape."],
  catches: ["Caught again.", "You know my tricks.", "That's {n} catches!", "Quick paws.", "You got me.", "Time for a truce?"],
  pets: ["That's {n} pats.", "I lost count at purr.", "You know the spot.", "My favorite hand.", "I could get used to this.", "I saved you this ear."],
  pokes: ["One paw's worth is plenty.", "A little space.", "Paws to yourself.", "Too many taps.", "I'll tuck my nose away.", "Tail says enough."],
  lifts: ["Up again?", "I know this view.", "Easy on the whiskers.", "I brought my own paws.", "My feet miss the ground.", "Another lift."],
  throws: ["I prefer to jump.", "All four paws, please.", "I can do my own flying.", "Let's stay down here.", "Enough flying.", "A gentle landing next time."],
} satisfies Record<string, string[]>;
export type Habit = keyof typeof reactions;

export function replies(habit: Habit, fact: Fact) {
  const match = fact.what && specific[habit]?.[fact.what];
  return (match || reactions[habit]).filter(text =>
    (!text.includes("{what}") || !!fact.what) && (!text.includes("{n}") || fact.n != null));
}
