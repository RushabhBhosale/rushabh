import Link from "next/link";
import { rupees, type Price } from "@/lib/content";

/** Starting prices with what each one includes */
export const Prices = ({ list, linked }: { list: Price[]; linked?: boolean }) => (
  <ul className="p-prices">{list.map((p) => <li key={p.name}>
    <h3>{linked ? <Link href={`/services/${p.service}`}>{p.name}</Link> : p.name}</h3>
    <p className="is-price"><span>From</span> {rupees(p.from)}</p>
    <p>{p.includes}</p>
  </li>)}</ul>
);
