import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import SmoothScroll from "@/components/SmoothScroll";
import "./globals.css";

const display = Bricolage_Grotesque({ variable: "--font-display", subsets: ["latin"], weight: ["600", "700", "800"] });
const body = Instrument_Sans({ variable: "--font-body", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://ebee.lk"),
  title: "Ebee · Household goods and appliances",
  description: "Ebee sells kitchenware, appliances, furniture, tools and everyday home goods to families in Sri Lanka.",
  icons: { icon: "/icon.svg", apple: "/apple-icon.png" },
  openGraph: { title: "Ebee · Household retail in Sri Lanka", images: ["/share.jpg"] },
};
export const viewport: Viewport = { themeColor: "#E0E3E8" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
