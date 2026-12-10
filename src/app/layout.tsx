import type { Metadata } from "next";
import { Inter, Sora } from "next/font/google";
import "./globals.css";
import { site } from "@/data/site";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | Valve & Precision Machined Components, Bangalore`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  keywords: [
    "valve components",
    "actuator stem",
    "piston rods",
    "yoke pins",
    "precision machined components",
    "CNC machining Bangalore",
    "M.V.TECHNICS",
  ],
  icons: { icon: "/images/favicon.png" },
  openGraph: {
    type: "website",
    siteName: site.name,
    title: `${site.name} | Valve & Precision Machined Components`,
    description: site.description,
    images: [{ url: "/images/home-banner/cnc-lathe.png", width: 1920, height: 800 }],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${sora.variable} h-full`}>
      {/* Browser extensions (e.g. ColorZilla) add attributes to <body> before React loads. */}
      <body className="flex min-h-full flex-col" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
