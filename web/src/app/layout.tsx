import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, JetBrains_Mono } from "next/font/google";
import "./globals.css";

// Identidade Fim!: Bricolage Grotesque (display e UI — letra com personalidade,
// nada de fonte padrão de template) + JetBrains Mono só para código de verdade.
const fimSans = Bricolage_Grotesque({
  variable: "--font-fim-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const fimMono = JetBrains_Mono({
  variable: "--font-fim-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Fim! — o aviso de tarefa concluída do seu agente de IA",
  description:
    "Deixe a aba aberta, passe as instruções para o seu agente de IA e receba na hora uma notificação (com alarme opcional) quando a tarefa terminar. Grátis, sem cadastro, push via ntfy.sh.",
  keywords: [
    "agente de IA",
    "notificação",
    "tarefa concluída",
    "ntfy",
    "webhook",
    "REST",
    "alarme",
  ],
  authors: [{ name: "Fim!" }],
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/icon-512.png",
    apple: "/icon-192.png",
  },
  openGraph: {
    title: "Fim! — seu agente de IA terminou, você fica sabendo na hora",
    description:
      "Notificação e alarme quando o agente de IA termina a tarefa. Basta uma requisição REST.",
    siteName: "Fim!",
    type: "website",
    images: ["/icon-512.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#060d09",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning className="dark">
      <body
        className={`${fimSans.variable} ${fimMono.variable} bg-noite font-sans text-tinta antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
