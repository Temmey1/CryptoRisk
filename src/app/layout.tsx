import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Disclaimer } from "@/components/layout/Disclaimer";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "CryptoRisk — Data-Driven Crypto Risk Analysis",
  description: "Identify safer crypto projects using data-driven risk scoring, safety signals, and smart alerts. Not financial advice.",
  keywords: ["crypto", "risk analysis", "cryptocurrency", "defi", "safety", "alerts"],
  openGraph: {
    title: "CryptoRisk — Data-Driven Crypto Risk Analysis",
    description: "Identify safer crypto projects using data-driven risk scoring.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-bg-base min-h-screen font-body antialiased">
        <Providers>
          <div className="relative">
            <Navbar />
            <main className="min-h-[calc(100vh-64px)]">
              {children}
            </main>
            <Disclaimer />
          </div>
        </Providers>
      </body>
    </html>
  );
}
