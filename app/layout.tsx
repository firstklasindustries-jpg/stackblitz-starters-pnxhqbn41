import type { Metadata } from "next";
import "../styles/globals.css";
export const metadata: Metadata = { title: "Maskinvärdering", description: "Indikativ värdering för entreprenadmaskiner" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="sv"><body>{children}</body></html>);
}