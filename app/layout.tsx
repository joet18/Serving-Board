import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import ServingRainBackdrop from "./components/ServingRainBackdrop";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Serving Board",
  description: "Discover, organize, and join church serving opportunities.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ServingRainBackdrop>{children}</ServingRainBackdrop>
      </body>
    </html>
  );
}
