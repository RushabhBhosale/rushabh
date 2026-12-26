import type { Rand } from "./mind";

// Only template strings, never filled-in facts. Share recent lines between
// mounts in this document, and record them only once the bubble fits.
const recent: string[] = [];
export function pick(rand: Rand, list: readonly string[]) {
  const fresh = list.filter(text => !recent.includes(text));
  if (fresh.length) return fresh[Math.floor(rand() * fresh.length)];
  return recent.slice(0, -24).find(text => list.includes(text)) ?? "";
}
export function remember(text: string) {
  const index = recent.indexOf(text);
  if (index !== -1) recent.splice(index, 1);
  recent.push(text);
  if (recent.length > 300) recent.shift();
}
