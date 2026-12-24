import type { ReactNode } from "react";
import type { Kind } from "./kinds";

/** Six sample screens for one kind of business: website, app, admin, booking, search result and automation. */
export function draw(k: Kind, name: string): ReactNode[] {
  const Art = <svg viewBox="0 0 200 200">{k.art}</svg>;
  return [
    <div key="0" className="s-site"><p><b>{name}</b>{k.site.links.map((l) => <span key={l}>{l}</span>)}</p><div><strong>{k.site.line}</strong><em>{k.site.button}</em></div>{Art}</div>,
    <div key="1" className="s-app"><p>{k.app.hello}</p><b>{name}</b><div><strong>{k.app.next}</strong><span>{k.app.when}</span></div><ul>{k.app.list.map(([a, b]) => <li key={a}>{a}<span>{b}</span></li>)}</ul><em>{k.app.button}</em></div>,
    <div key="2" className="s-desk"><ul>{k.desk.side.map((l) => <li key={l}>{l}</li>)}</ul><div><strong>{k.desk.title}</strong>{k.desk.rows.map(([a, b], i) => <p key={a}><i>{a}</i><span className={i < 1 ? "is-now" : undefined}>{b}</span></p>)}</div></div>,
    <div key="3" className="s-book"><p>{name}</p><strong>{k.book.title}</strong><span>{k.book.days}</span><ol>{["Mon", "Tue", "Wed", "Thu", "Fri"].map((d, i) => <li key={d} className={i === 2 ? "is-now" : undefined}>{d}<b>{12 + i}</b></li>)}</ol><ul>{k.book.options.map(([a, b], i) => <li key={a} className={i === 1 ? "is-now" : undefined}>{a}<span>{b}</span></li>)}</ul><em>{k.book.pay}</em></div>,
    <div key="4" className="s-find"><p>{k.search.query}<svg viewBox="0 0 24 24"><path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5" /></svg></p><div><div><b>{name}</b><strong>{k.search.title}</strong><span>{k.search.text}</span></div>{Art}</div><ul>{k.search.links.map((l) => <li key={l}>{l}</li>)}</ul></div>,
    <div key="5" className="s-auto"><p>{k.auto.event}</p><div><b>{name}</b>{k.auto.message}</div><p>Written for you, waiting for your yes</p><p><em>Send</em><span>Edit</span></p></div>,
  ];
}
