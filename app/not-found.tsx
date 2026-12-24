import type { Metadata } from "next";
import Link from "next/link";
import { Shell, Trail } from "@/components/Shell";

export const metadata: Metadata = { title: "Page not found | Rushabh Bhosale", robots: { index: false } };
export default function NotFound() {
  return <Shell><div className="b-wrap p-top p-lost"><Trail steps={[]} /><h1>This page is not here</h1><div><p className="p-line">The address may have changed. These will get you moving again.</p><div className="b-links"><Link className="b-link" href="/services">Services</Link><Link className="b-link" href="/projects">Projects</Link><Link className="b-link" href="/contact">Contact</Link></div></div></div></Shell>;
}
