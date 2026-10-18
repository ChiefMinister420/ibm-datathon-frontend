import { Martian_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";

const mono = Martian_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata = { title: "CivicPulse", description: "Citizen reports on a heatmap" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={mono.variable}>
      <body className="flex min-h-dvh flex-col bg-background text-foreground">
        <Navbar />
        {children}
      </body>
    </html>
  );
}
