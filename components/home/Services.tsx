"use client";

import Link from "next/link";
import { useState, type CSSProperties, type ReactNode } from "react";
import { services } from "@/lib/content";
import { kinds } from "./kinds";
import { draw } from "./screens";
import { tell } from "./visitor";

/** Six services, shown together as six details of the visitor's own business. Choosing a kind or typing a name redraws all of them. `full` gives each one its longer description. */
export function Services({ title, full }: { title: ReactNode; full?: boolean }) {
  const [k, setK] = useState(kinds[0]);
  const [typed, setTyped] = useState("");
  const [picked, setPicked] = useState("");
  const name = typed.trim() || k.name;
  const choose = (kind: string, called: string) => { setPicked(kind); tell({ kind, name: called.trim() }); };
  const screens = draw(k, name);
  return (
    <div className={full ? "b-build is-full" : "b-build"} style={{ "--tint": k.tint, "--pale": k.pale } as CSSProperties}>
      <div className="b-build__head">
        {title}
        <div className="b-try">
          <fieldset><legend>What do you run?</legend>{kinds.map((o) => <label key={o.id}><input type="radio" name="kind" checked={o === k} onChange={() => { setK(o); choose(o.id, typed); }} /><span>{o.id}</span></label>)}</fieldset>
          <label className="b-called">What is it called?<input type="text" value={typed} maxLength={22} placeholder={k.name} autoComplete="off" spellCheck={false} onChange={(e) => { setTyped(e.target.value); choose(picked, e.target.value); }} /></label>
        </div>
      </div>
      <ul className="b-services">
        {services.map((s, i) => <li key={s.slug}><div className="b-screen" aria-hidden="true" key={k.id}>{screens[i]}</div><h3><Link href={`/services/${s.slug}`}>{s.name}</Link></h3><p>{full ? s.what : s.short}</p></li>)}
      </ul>
    </div>
  );
}
