import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { pages } from "@/lib/pages";

export const dynamic = "force-static";
export const dynamicParams = false;
const key = (path: string) => (path === "/" ? "home" : path.slice(1));
export const generateStaticParams = () => pages.map((p) => ({ path: key(p.path).split("/") }));

/** The picture shown when a page is shared: its title and my name, with me, the shelf and the cat from assets/share.png behind them.
 *  Phones and LinkedIn show it small, so the title is as large as it can be. */
export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params, page = pages.find((p) => key(p.path) === path.join("/"));
  if (!page) return new Response("Not found", { status: 404 });
  const [font, scene] = await Promise.all([readFile(join(process.cwd(), "assets/archivo-condensed.ttf")), readFile(join(process.cwd(), "assets/share.png"), "base64")]);
  const home = page.path === "/", title = home ? "Rushabh Bhosale" : page.name, size = home ? 172 : title.length > 44 ? 72 : title.length > 30 ? 86 : title.length > 22 ? 104 : 124;
  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", color: "#2a1a12", fontFamily: "Archivo" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`data:image/png;base64,${scene}`} alt="" width={1200} height={630} style={{ position: "absolute", left: 0, top: 0 }} />
      <div style={{ display: "flex", position: "absolute", left: 414, top: home ? 46 : 56, width: 740, fontSize: size, lineHeight: home ? 0.9 : 0.96, textTransform: "uppercase", textWrap: "balance" }}>{title}</div>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", position: "absolute", left: 690, right: 40, top: 501, bottom: 0, color: "#f8cb50", fontSize: home ? 46 : 37, lineHeight: 1.16 }}>{!home && <span style={{ color: "#fff" }}>Rushabh Bhosale</span>}<span>Freelance software developer</span></div>
    </div>,
    { width: 1200, height: 630, fonts: [{ name: "Archivo", data: font, weight: 800 }] },
  );
}
