import type { Metadata, Viewport } from "next";
import { Pixelify_Sans, Press_Start_2P } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { Suspense } from "react";
import AccountSync from "@/components/AccountSync";
import AppShell from "@/components/AppShell";
import SoundEffects from "@/components/SoundEffects";
import VisitTracker from "@/components/VisitTracker";

const pixelBody = Pixelify_Sans({ variable: "--font-pixel-body", subsets: ["latin"] });
const pixelHead = Press_Start_2P({ variable: "--font-pixel-head", weight: "400", subsets: ["latin"] });
// Digits 0-9 only. In Pixelify Sans and Press Start 2P the numeral 5 looks like the letter S, so numbers use
// Silkscreen, whose 5 is clearly a 5. unicode-range means every other character keeps the fonts above.
// size-adjust is measured per font so digits sit at the same height as the letters around them:
// at the same size Silkscreen digits are 63 tall, Press Start 2P capitals 87 (-> 138%) and Pixelify Sans capitals 65;
// body text is mostly lowercase (x-height 47), so its digits are set a little under the capital height.
// adjustFontFallback is off because the generated fallback face would cover every character.
// (next/font needs each loader called directly at module level, so the two are written out in full.)
const digitsHead = localFont({
  src: [
    { path: "../fonts/silkscreen-400.woff2", weight: "400", style: "normal" },
    { path: "../fonts/silkscreen-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-pixel-digits-head",
  display: "swap",
  adjustFontFallback: false,
  declarations: [
    { prop: "unicode-range", value: "U+0030-0039" },
    { prop: "size-adjust", value: "138%" },
  ],
});
const digitsBody = localFont({
  src: [
    { path: "../fonts/silkscreen-400.woff2", weight: "400", style: "normal" },
    { path: "../fonts/silkscreen-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-pixel-digits-body",
  display: "swap",
  adjustFontFallback: false,
  declarations: [
    { prop: "unicode-range", value: "U+0030-0039" },
    { prop: "size-adjust", value: "90%" },
  ],
});

export const metadata: Metadata = {
  title: "BloodQuest",
  description: "One Life, One Quest. Gamified blood donation events.",
};

export const viewport: Viewport = { themeColor: "#D62839" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${pixelBody.variable} ${pixelHead.variable} ${digitsHead.variable} ${digitsBody.variable} h-full antialiased`}>
      <body className="min-h-full font-sans text-lg">
        <SoundEffects />
        <AccountSync />
        <Suspense fallback={null}>
          <VisitTracker />
        </Suspense>
        <Suspense fallback={null}>
          <AppShell>{children}</AppShell>
        </Suspense>
      </body>
    </html>
  );
}
