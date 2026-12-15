import type { Metadata, Viewport } from "next";
import { Pixelify_Sans, Press_Start_2P } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { Suspense } from "react";
import AppShell from "@/components/AppShell";
import SoundEffects from "@/components/SoundEffects";

const pixelBody = Pixelify_Sans({ variable: "--font-pixel-body", subsets: ["latin"] });
const pixelHead = Press_Start_2P({ variable: "--font-pixel-head", weight: "400", subsets: ["latin"] });
// Digits 0-9 only. In the two fonts above the numeral 5 looks like the letter S, so numbers use Silkscreen,
// whose 5 is clearly a 5. The unicode-range means every other character keeps using the fonts above.
const pixelDigits = localFont({
  src: [
    { path: "../fonts/silkscreen-400.woff2", weight: "400", style: "normal" },
    { path: "../fonts/silkscreen-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-pixel-digits",
  display: "swap",
  // No generated fallback face: it would cover every character and hide the real fonts behind it.
  adjustFontFallback: false,
  // size-adjust makes the digits as tall as the letters around them (Silkscreen's are small).
  declarations: [
    { prop: "unicode-range", value: "U+0030-0039" },
    { prop: "size-adjust", value: "150%" },
  ],
});

export const metadata: Metadata = {
  title: "BloodQuest",
  description: "One Life, One Quest. Gamified blood donation events.",
};

export const viewport: Viewport = { themeColor: "#D62839" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${pixelBody.variable} ${pixelHead.variable} ${pixelDigits.variable} h-full antialiased`}>
      <body className="min-h-full font-sans text-lg">
        <SoundEffects />
        <Suspense fallback={null}>
          <AppShell>{children}</AppShell>
        </Suspense>
      </body>
    </html>
  );
}
