import type { Metadata } from "next";
import { Archivo, Fraunces } from "next/font/google";
import { Providers } from "./providers";
import { Grain } from "@/components/Grain";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  axes: ["opsz"],
});

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
});

export const metadata: Metadata = {
  title: "Huzaifah Tariq",
  description: "Engineer, photographer, filmmaker, reader.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${fraunces.variable} ${archivo.variable}`}>
      <body>
        <Providers>
          <Grain />
          {children}
        </Providers>
      </body>
    </html>
  );
}
