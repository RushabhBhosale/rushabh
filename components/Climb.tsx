import { weekly } from "@/lib/projects";

const top = 240000;
const months: [string, number][] = [["Jan", 0], ["Mar", 8.4], ["May", 17.1], ["Jul", 25.9], ["Sep", 34.7]];
const week = (i: number) => new Date(Date.UTC(2026, 0, 1 + i * 7)).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
const compare = [["Impressions in a month", "21.9k", "840k"], ["Clicks in a month", "34", "2,559"], ["Average position", "12.7", "7.6"], ["People who click", "0.16%", "0.30%"]];

/** Real weekly numbers from Google Search Console for AnimeSparks */
export const Climb = () => (
  <figure className="p-climb">
    <figcaption>Google impressions each week, January to early November 2026</figcaption>
    <div className="is-chart" role="img" aria-label="Bar chart. Weekly impressions were 5,885 in the first week of January, stayed under 17,000 until mid August, and reached 206,750 in the week of 29 October.">
      {[0, 100000, 200000].map((v) => <span key={v} style={{ bottom: `${(v / top) * 100}%` }}>{v ? `${v / 1000}k` : 0}</span>)}
      <div>{weekly.map((v, i) => <i key={i} title={`Week of ${week(i)}: ${v.toLocaleString("en-IN")}`}><b style={{ height: `${(v / top) * 100}%` }} /></i>)}</div>
      {months.map(([m, i]) => <em key={m} style={{ left: `calc(3.4rem + (100% - 3.4rem) * ${i / weekly.length})` }}>{m}</em>)}
    </div>
    <table><thead><tr><th scope="col">AnimeSparks on Google</th><th scope="col">January</th><th scope="col">October</th></tr></thead><tbody>{compare.map(([n, a, b]) => <tr key={n}><th scope="row">{n}</th><td>{a}</td><td>{b}</td></tr>)}</tbody></table>
    <p>December 2026 is at 1.3M impressions. These are results from my own site and depend on many things, so they are not a promise for yours.</p>
  </figure>
);
