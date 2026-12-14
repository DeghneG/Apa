import "./globals.css";
import type { Metadata } from "next";
import { Atkinson_Hyperlegible_Next, Kalam } from "next/font/google";
import AppProvider from "@/components/AppProvider";
import Nav from "@/components/Nav";
import Link from "next/link";
import RegisterSW from "@/components/RegisterSW";

const body = Atkinson_Hyperlegible_Next({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const display = Kalam({ subsets: ["latin"], variable: "--font-display", display: "swap", weight: ["400", "700"] });

export const metadata: Metadata = {
  title: "Apa — include your Deaf classmate",
  description: "Learn everyday Filipino Sign Language and Deaf etiquette to include a Deaf classmate. For hearing classmates, teachers and staff.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable}`}>
      <body>
        <AppProvider>
          <div className="binder-holes" aria-hidden="true"><i /><i /><i /></div>
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-xl focus:bg-brand-dark focus:p-4 focus:font-bold focus:text-white">Skip to content</a>
          
          <RegisterSW />
          <Nav />
          <main id="main" className="relative max-w-[100rem] pb-8 pl-[2.2rem] pr-4 pt-6 md:pb-16 md:pl-[6.5rem] md:pr-6 md:pt-8">{children}</main>
          <footer className="relative max-w-[100rem] pb-32 pl-[2.2rem] pr-4 text-base text-ink-soft md:pb-12 md:pl-[6.5rem] md:pr-6">
            <div className="border-t-2 border-dashed border-brand/30 pt-6">
              <p className="mb-3 flex flex-wrap gap-x-6 gap-y-1 font-bold">
                <Link href="/print" className="underline">Teacher kit (print)</Link>
                <Link href="/certificate" className="underline">Certificate</Link>
              </p>
              <p className="measure">Signs are unverified FSL-105 recordings (CC BY 4.0). AI never creates or judges signs.</p>
            </div>
          </footer>
        </AppProvider>
      </body>
    </html>
  );
}
