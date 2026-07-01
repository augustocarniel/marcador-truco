import { DM_Sans, DM_Serif_Display } from "next/font/google";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

const dmSerif = DM_Serif_Display({
  variable: "--font-dm-serif",
  weight: "400",
  subsets: ["latin"],
});

export const metadata = {
  title: "Marcador de Truco",
  description: "Marcador simples de Truco Paulista — até 12 pontos por perna",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="pt-BR"
      className={`${dmSans.variable} ${dmSerif.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body
        className="min-h-full bg-felt font-sans text-cream"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
