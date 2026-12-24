import type { Metadata, Viewport } from "next";
import { site } from "@/lib/content";
import { live } from "@/lib/seo";
import "./base.css";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: "Rushabh Bhosale, Freelance Software Developer in India",
  robots: live ? { index: true, follow: true, "max-image-preview": "large" } : { index: false, follow: false }, // only the real site may appear in search
};
export const viewport: Viewport = { themeColor: "#f8cb50", colorScheme: "light" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
