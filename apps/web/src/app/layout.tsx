import type { Metadata, Viewport } from "next";
import { Literata, Schibsted_Grotesk } from "next/font/google";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";

import { brand } from "@/config/brand";
import { layoutOf } from "@/config/design";
import { getDesign } from "@/lib/design-server";
import { fontClasses as darkroomFonts } from "./designs/darkroom/fonts";
import { fontClasses as focusFonts } from "./designs/focus/fonts";
import { fontClasses as herbariumFonts } from "./designs/herbarium/fonts";
import { fontClasses as posterFonts } from "./designs/poster/fonts";
import { fontClasses as queueFonts } from "./designs/queue/fonts";
import { fontClasses as risoFonts } from "./designs/riso/fonts";
import { fontClasses as shelfFonts } from "./designs/shelf/fonts";
import { DesignPicker } from "./DesignPicker";
import { DesignProvider } from "./DesignContext";
import { NavIcon } from "./NavIcon";
import { Notifications } from "./Notifications";
import { HeaderSearch } from "./HeaderSearch";
import "./globals.css";
// Each proposal's rules apply only under its data-design or data-layout (see
// config/design.ts).
import "./designs/queue/design.css";
import "./designs/shelf/design.css";
import "./designs/poster/design.css";
import "./designs/riso/design.css";
import "./designs/focus/design.css";
import "./designs/herbarium/design.css";
import "./designs/darkroom/design.css";
import "./designs/motion/design.css";

// The proposals' fonts are not preloaded, so a browser downloads them only
// for the design it shows.
const designFonts = [queueFonts, shelfFonts, posterFonts, risoFonts, focusFonts, herbariumFonts, darkroomFonts].filter(Boolean).join(" ");

const literata = Literata({ subsets: ["latin", "latin-ext"], variable: "--font-literata", display: "swap" });
const schibsted = Schibsted_Grotesk({ subsets: ["latin", "latin-ext"], variable: "--font-schibsted", display: "swap" });

export const metadata: Metadata = {
  title: { default: brand.name, template: `%s | ${brand.name}` },
  description: brand.description,
  // Installed on an iPhone or iPad, the app opens full screen under its name.
  appleWebApp: { capable: true, title: brand.name, statusBarStyle: "default" },
};

// The browser bar and the installed app's title bar take the page's --paper.
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#eef1f4" },
    { media: "(prefers-color-scheme: dark)", color: "#151b23" },
  ],
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const design = await getDesign();
  const layout = layoutOf(design);
  return (
    <html
      lang="en"
      className={`${literata.variable} ${schibsted.variable} ${designFonts}`.trim()}
      data-design={design === "current" ? undefined : design}
      data-layout={layout === "current" ? undefined : layout}
      suppressHydrationWarning
    >
      <body>
        {/* Marks the page once its first frame is on screen, so entrances
            start when they can be seen rather than while the page is still
            loading (see .folder in globals.css). */}
        <script
          dangerouslySetInnerHTML={{
            __html: "requestAnimationFrame(function(){requestAnimationFrame(function(){document.documentElement.dataset.painted=''})})",
          }}
        />
        <div className="backdrop" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <header className="masthead">
          <div className="masthead-inner">
            <Link href="/" className="wordmark">
              {brand.name}
            </Link>
            <Suspense fallback={<div className="header-search" />}>
              <HeaderSearch />
            </Suspense>
            <nav aria-label="Main">
              <ul className="nav">
                <li>
                  <Link href="/articles">
                    <NavIcon name="library" />
                    Library
                  </Link>
                </li>
                <li>
                  <Link href="/collections">
                    <NavIcon name="collections" />
                    Collections
                  </Link>
                </li>
                <li>
                  <Link href="/add">
                    <NavIcon name="add" />
                    Add articles
                  </Link>
                </li>
                <li>
                  <a href="/api/export" download>
                    <NavIcon name="export" />
                    Export JSON
                  </a>
                </li>
              </ul>
            </nav>
            <div className="masthead-tools">
              <DesignProvider design={design}>
                <DesignPicker />
              </DesignProvider>
              <Notifications />
            </div>
          </div>
        </header>
        <DesignProvider design={design}>
          <main className="page">{children}</main>
        </DesignProvider>
      </body>
    </html>
  );
}
