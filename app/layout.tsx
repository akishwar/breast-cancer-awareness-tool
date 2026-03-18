import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Breast Cancer Risk Assessment",
  description: "Check your breast health in minutes. Early detection saves lives.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} min-h-screen bg-medical-softblue dark:bg-zinc-950 text-foreground transition-colors`}>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
