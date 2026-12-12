import type { Metadata, Viewport } from "next";
import { Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Script from "next/script";
import { SomRelaxante } from "@/components/fim/som-relaxante";

// Identidade Fim!: Space Grotesk (títulos/UI) + JetBrains Mono (códigos).
// Nada de Geist, a fonte padrão do template Next/Vercel.
const fimSans = Space_Grotesk({
  variable: "--font-fim-sans",
  subsets: ["latin"],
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
    // Mesma arte (logo.svg) em todos os tamanhos: PNGs gerados a partir dele.
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { url: "/apple-icon-180.png", sizes: "180x180", type: "image/png", rel: "apple-touch-icon" },
    ],
  },
  openGraph: {
    title: "Fim! — seu agente de IA terminou, você fica sabendo na hora",
    description:
      "Notificação e alarme quando o agente de IA termina a tarefa. Basta uma requisição REST.",
    siteName: "Fim!",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 1200, alt: "Fim! — check da marca" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#09090b",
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
      <head><Script id="m-anim" strategy="beforeInteractive">{`document.documentElement.classList.add('m-anim');setTimeout(function(){document.documentElement.classList.add('m-go')},1600);if(window.requestAnimationFrame)requestAnimationFrame(function(){requestAnimationFrame(function(){document.documentElement.classList.add('m-go')})});`}</Script></head>
      <body
        className={`${fimSans.variable} ${fimMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <SomRelaxante />
      </body>
    </html>
  );
}
