import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, League_Gothic, Noto_Serif_TC } from "next/font/google";
import { INTRO_SCRIPT } from "@/components/Intro";
import { MonsterLife } from "@/components/MonsterLife";
import { DuotoneFilter } from "@/components/Photo";
import { site } from "@/lib/site";
import "./globals.css";

const league = League_Gothic({
  variable: "--font-league",
  subsets: ["latin"],
});

const mono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
});

// CJK fonts are split by unicode-range on the Google side, so there is no
// single subset worth preloading.
const serif = Noto_Serif_TC({
  variable: "--font-noto-serif",
  weight: ["400", "700"],
  preload: false,
});

export const metadata: Metadata = {
  title: { default: site.name, template: `%s — ${site.name}` },
  description: site.description,
};

export const viewport: Viewport = {
  themeColor: "#0b0b0b",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="zh-Hant"
      className={`${league.variable} ${mono.variable} ${serif.variable} antialiased`}
      // The intro script and MonsterLife set attributes here before React takes over.
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
      </head>
      <body>
        <DuotoneFilter />
        <MonsterLife />
        {children}
      </body>
    </html>
  );
}
