import type { Rules } from "./world";

/* What the cat may use on the homepage. Another page gets its own list like this one. */
export const homepage: Rules = {
  letters: ".b-name > span, .b-role, main h2, main h3, .b-end h2",
  solids: [[".b-hero .is-phone, .b-hero .is-back", 5.6], [".b-hero .is-card, .b-hero .is-ledge"], [".b-services .b-screen > div:not(.s-auto)"], [".b-compare, .b-frame, .b-bubble"]],
  outlines: ".b-hero .is-me",
  edges: ".b-frame.is-phones > img, .b-frame.is-hr > img + img, .s-auto > div, .s-app > div, .b-to img, .b-actions .b-btn, .b-links .b-link, .p-more .b-link",
  lines: ".b-get li, .b-faq details, .b-end footer",
  dividers: [[".b-hero", "bottom"], [".b-how", "top"], [".b-how", "bottom"], [".b-end", "top"], [".b-end", "bottom"]],
  parts: [["hero", ".b-hero"], ["services", "#services"], ["benefits", "#benefits"], ["work", "#work"], ["scene", ".b-scene"], ["process", "#process"], ["questions", "#questions"], ["contact", "#contact"]],
  controls: "a, button, input, select, textarea, summary, label",
  cards: ".b-services li", /* the whole card is one link: it may sit there, but a click goes to the link */
  ignore: ".b-head, .assist, .cat, .skip, script, style, .b-site, .is-dark",
  fixed: ".b-head, .assist__open, .assist__wa, .assist__panel, .assist [role=dialog]",
  bar: ".b-head",
  restless: "scene",
  moves: ".b-services .b-screen > div, .b-compare, .b-frame, .b-bubble, .b-hero .is-phone, .b-hero .is-back, .b-btn, .b-link, .b-to img", /* not the screen in the hero: an arm rests on it */
  message: ".b-bubble",
  writing: ".b-picks",
  send: ".b-send .b-btn",
  projects: "#work article",
  props: { bakery: "hat", clinic: "mirror", gym: "band", shop: "tag" },
  names: { hero: "the top", services: "the services", benefits: "the reasons", work: "the projects", scene: "the layers", process: "the steps", questions: "the questions", contact: "the contact bit" },
  turns: "[aria-label='Next project'], [aria-label='Previous project']",
  next: "[aria-label='Next project']",
  helper: ".assist__open",
  kinds: ".b-services input[type=radio], #services input[type=radio]",
  called: ".b-called input",
  when: ".b-picks input[type=radio]",
  button: ".b-end footer > p",
};
