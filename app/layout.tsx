import type { Metadata } from "next";
import "./globals.css";
import { Geist, Lora } from "next/font/google";
import { cn } from "@/lib/utils";
import { ThemeProvider } from "@/components/theme-provider";
import { SiteAnalytics } from "@/components/site-analytics";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const lora = Lora({
  subsets: ["latin"],
  variable: "--font-lora",
  weight: ["400", "500"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Happy Chameleon — Learn SEO, GEO & AI",
  icons: { icon: "/happy-chameleon-green-pointed.png" },
  description:
    "Test your knowledge at beginner, intermediate, or expert level. Choose SEO, GEO, Mixed, or AI in Practice.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={cn(geist.variable, lora.variable)}
      suppressHydrationWarning
    >
      <body>
        <ThemeProvider>{children}</ThemeProvider>
        <SiteAnalytics />
      </body>
    </html>
  );
}
