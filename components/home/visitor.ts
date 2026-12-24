import { useSyncExternalStore } from "react";

/** What the visitor picked in the services section, so the message at the end can already mention it. It stays in the page. */
export type Visitor = { kind: string; name: string };
const nobody: Visitor = { kind: "", name: "" };
let now = nobody;
const listeners = new Set<() => void>();
export const tell = (v: Visitor) => { now = v; listeners.forEach((l) => l()); };
export const useVisitor = () => useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => now, () => nobody);
