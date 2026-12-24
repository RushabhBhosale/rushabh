import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { pages } from "@/lib/pages";

export const dynamic = "force-static";
export const dynamicParams = false;
const key = (path: string) => (path === "/" ? "home" : path.slice(1));
export const generateStaticParams = () => pages.map((p) => ({ path: key(p.path).split("/") }));

/** The picture shown when a page is shared: its title, my name and me */
export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params, page = pages.find((p) => key(p.path) === path.join("/"));
  if (!page) return new Response("Not found", { status: 404 });
  const [font, photo] = await Promise.all([readFile(join(process.cwd(), "assets/archivo-condensed.ttf")), readFile(join(process.cwd(), "assets/portrait.png"), "base64")]);
  const title = page.path === "/" ? "Rushabh Bhosale" : page.name, size = title.length > 62 ? 74 : title.length > 40 ? 86 : 104;
  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", background: "#f8cb50", color: "#2a1a12", fontFamily: "Archivo" }}>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 760, padding: "64px 0 60px 68px" }}>
        <div style={{ fontSize: size, lineHeight: 0.94, textTransform: "uppercase", textWrap: "balance" }}>{title}</div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 38, lineHeight: 1.2 }}>{page.path !== "/" && <span>Rushabh Bhosale</span>}<span>{page.path === "/" ? "Freelance software developer in India" : "Freelance software developer"}</span></div>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`data:image/png;base64,${photo}`} alt="" width={600} height={600} style={{ position: "absolute", right: -120, bottom: 0 }} />
    </div>,
    { width: 1200, height: 630, fonts: [{ name: "Archivo", data: font, weight: 800 }] },
  );
}
