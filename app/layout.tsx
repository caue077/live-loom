import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Live Loom — Cortes de vídeo", description: "Organize vídeos e acompanhe transmissões ao vivo." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="pt-BR"><body>{children}</body></html>; }
