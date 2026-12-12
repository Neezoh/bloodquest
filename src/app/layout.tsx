import type { Metadata, Viewport } from "next";
import { Pixelify_Sans, Press_Start_2P } from "next/font/google";
import "./globals.css";
import { Suspense } from "react";
import AppShell from "@/components/AppShell";
import SoundEffects from "@/components/SoundEffects";

const pixelBody = Pixelify_Sans({ variable: "--font-pixel-body", subsets: ["latin"] });
const pixelHead = Press_Start_2P({ variable: "--font-pixel-head", weight: "400", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "BloodQuest",
  description: "One Life, One Quest. Gamified blood donation events.",
};

export const viewport: Viewport = { themeColor: "#D62839" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${pixelBody.variable} ${pixelHead.variable} h-full antialiased`}>
      <body className="min-h-full font-sans text-lg">
        <SoundEffects />
        <Suspense fallback={null}>
          <AppShell>{children}</AppShell>
        </Suspense>
      </body>
    </html>
  );
}
