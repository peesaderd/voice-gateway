import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "Business OS — Admin Dashboard",
  description:
    "Business OS unified admin platform for revenue, orders, queue management, and AI-powered analytics.",
  keywords: ["admin", "dashboard", "business", "analytics", "queue management"],
  authors: [{ name: "Business OS" }],
  viewport: {
    width: "device-width",
    initialScale: 1,
    themeColor: "#080b12",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable} bg-background`}>
      <body className="font-sans antialiased text-foreground bg-background">
        {children}
      </body>
    </html>
  );
}
