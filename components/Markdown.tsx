import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const headings = (text: string) => [...text.replace(/```[\s\S]*?```/g, "").matchAll(/^## (.+)$/gm)].map((m) => ({ id: slug(m[1]), name: m[1] }));

/** Bold, code and links inside a line */
const inline = (t: string): ReactNode[] => t.split(/(\*\*.+?\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g).map((p, i) => {
  if (p.startsWith("**")) return <strong key={i}>{p.slice(2, -2)}</strong>;
  if (p.startsWith("`")) return <code key={i}>{p.slice(1, -1)}</code>;
  const link = p.match(/^\[(.+)\]\((.+)\)$/);
  if (!link) return p;
  return link[2].startsWith("/") ? <Link key={i} href={link[2]}>{link[1]}</Link> : <a key={i} href={link[2]} target="_blank" rel="noopener">{link[1]}</a>;
});

/** The small part of Markdown that content/guides uses: headings, paragraphs, lists, code and pictures. */
export function Markdown({ text }: { text: string }) {
  const blocks = text.split(/(```[\s\S]*?```)/g).flatMap((b) => (b.startsWith("```") ? [b] : b.split(/\n{2,}/))).map((b) => b.trim()).filter(Boolean);
  return blocks.map((b, i) => {
    if (b.startsWith("```")) return <pre key={i} tabIndex={0}><code>{b.replace(/^```\w*\n|\n?```$/g, "")}</code></pre>;
    if (b.startsWith("### ")) return <h3 key={i}>{inline(b.slice(4))}</h3>;
    if (b.startsWith("## ")) return <h2 key={i} id={slug(b.slice(3))}>{inline(b.slice(3))}</h2>;
    const pic = b.match(/^!\[(.+)\]\((.+)\)$/);
    if (pic) return <Image key={i} src={pic[2]} alt={pic[1]} width={1445} height={305} sizes="(min-width: 1000px) 46rem, 92vw" />;
    if (/^- /.test(b)) return <ul key={i}>{b.split(/\n(?=- )/).map((l) => <li key={l}>{inline(l.slice(2))}</li>)}</ul>;
    if (/^1\. /.test(b)) return <ol key={i}>{b.split(/\n(?=\d+\. )/).map((l) => <li key={l}>{inline(l.replace(/^\d+\. /, ""))}</li>)}</ol>;
    return <p key={i}>{inline(b.replace(/\n/g, " "))}</p>;
  });
}
