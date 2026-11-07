import type { Metadata } from "next";
import "./globals.css";
import { Geist, Lora } from "next/font/google";
import { cn } from "@/lib/utils";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const lora = Lora({
  subsets: ["latin"],
  variable: "--font-lora",
  weight: ["400", "500"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Signal — Learn to be found",
  description:
    "Build your SEO, GEO, and AI visibility knowledge, one simple question at a time. Start with our free beginner quiz.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={cn(geist.variable, lora.variable)}>
      <body>{children}</body>
    </html>
  );
}
