import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FitForm AI — your training system",
  description: "Build strength, cook familiar food, and practice habits that fit your life.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
