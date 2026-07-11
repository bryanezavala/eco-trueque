import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import BottomNavigation from "@/components/BottomNavigation";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Eco-Trueque - Reciclaje por Alimentos",
  description: "Intercambia tus materiales reciclables por alimentos de primera necesidad",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="bg-neutral-100 dark:bg-neutral-900 min-h-full text-neutral-900 dark:text-neutral-50 flex flex-col justify-start">
        <div className="w-full max-w-md mx-auto min-h-screen bg-white dark:bg-neutral-950 relative shadow-2xl flex flex-col pb-16 border-x border-neutral-200/50 dark:border-neutral-800/50">
          <main className="flex-1 w-full">
            {children}
          </main>
          <BottomNavigation />
        </div>
      </body>
    </html>
  );
}
