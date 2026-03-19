import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  DM_Sans,
  IBM_Plex_Mono,
} from "next/font/google";
import "./globals.css";

// Estas tipografias crean la identidad visual global del proyecto:
// una sans limpia para lectura, una serif elegante para titulos
// y una mono para detalles tecnicos cuando haga falta.
const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "ERP System",
  description: "Inicio de sesion y panel base del sistema ERP.",
};

// El layout raiz envuelve toda la app y aplica idioma,
// fuentes globales y estructura base del documento HTML.
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${dmSans.variable} ${cormorant.variable} ${plexMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[var(--background)] text-[var(--foreground)]">
        {children}
      </body>
    </html>
  );
}
