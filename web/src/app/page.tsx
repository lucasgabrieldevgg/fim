"use client"

import { useEffect } from "react"
import { CircleHelp, House } from "lucide-react"
import { Toaster } from "sonner"
import { useHashRoute } from "@/hooks/use-hash-route"
import { isValidCode } from "@/lib/fim-shared"
import { Landing } from "@/components/fim/landing"
import { Panel } from "@/components/fim/panel"
import { AgentInstructions } from "@/components/fim/agent-instructions"
import { HowItWorks } from "@/components/fim/how-it-works"

export default function Home() {
  const [route, navigate] = useHashRoute()

  useEffect(() => {
    document.title = "Fim! — o aviso de tarefa concluída do seu agente de IA"
  }, [])

  // Código inválido na URL cai no início
  useEffect(() => {
    if ((route.view === "painel" || route.view === "agente") && !isValidCode(route.code)) {
      navigate("#/")
    }
  }, [route, navigate])

  const navBtn = (ativo: boolean) =>
    `inline-flex min-h-11 items-center gap-2 rounded-full px-4 py-2 text-base font-bold transition-colors ${
      ativo
        ? "bg-verde text-verde-fundo"
        : "text-nevoa hover:bg-mata-2 hover:text-tinta"
    }`

  return (
    <div className="flex min-h-dvh flex-col bg-noite text-tinta">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-verde focus:px-5 focus:py-2.5 focus:font-bold focus:text-verde-fundo"
      >
        Pular para o conteúdo
      </a>

      <header className="sticky top-0 z-40 border-b border-linha bg-noite/95 backdrop-blur-sm">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <button
            onClick={() => navigate("#/")}
            className="flex min-h-11 items-center gap-3 rounded-full pr-2"
            aria-label="Fim! — ir para o início"
          >
            <img
              src="/icon-512.png"
              alt=""
              width={44}
              height={44}
              className="size-11 rounded-[14px]"
            />
            <span className="text-2xl font-extrabold tracking-[-0.02em]">
              fim<span className="text-verde">!</span>
            </span>
          </button>
          <nav className="flex items-center gap-1" aria-label="Navegação principal">
            <button
              onClick={() => navigate("#/")}
              aria-current={route.view === "inicio" ? "page" : undefined}
              className={navBtn(route.view === "inicio")}
            >
              <House className="size-5" aria-hidden />
              <span className="hidden sm:inline">Início</span>
            </button>
            <button
              onClick={() => navigate("#/como-funciona")}
              aria-current={route.view === "como-funciona" ? "page" : undefined}
              className={navBtn(route.view === "como-funciona")}
            >
              <CircleHelp className="size-5" aria-hidden />
              Como funciona
            </button>
          </nav>
        </div>
      </header>

      <main id="conteudo" className="flex-1">
        {route.view === "inicio" && <Landing navigate={navigate} />}
        {route.view === "painel" && isValidCode(route.code) && <Panel code={route.code} />}
        {route.view === "agente" && isValidCode(route.code) && (
          <AgentInstructions code={route.code} navigate={navigate} />
        )}
        {route.view === "como-funciona" && <HowItWorks navigate={navigate} />}
      </main>

      <footer className="mt-auto border-t border-linha pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto flex w-full max-w-5xl flex-col items-start justify-between gap-3 px-4 py-6 text-sm text-nevoa sm:flex-row sm:items-center sm:px-6">
          <p className="flex items-center gap-2.5">
            <img src="/icon-512.png" alt="" width={28} height={28} className="size-7 rounded-lg" />
            <span>
              <strong className="text-tinta">
                fim<span className="text-verde">!</span>
              </strong>{" "}
              — avisos de conclusão para agentes de IA. Push via{" "}
              <a
                href="https://ntfy.sh"
                target="_blank"
                rel="noreferrer"
                className="font-bold text-verde-claro underline decoration-verde/50 underline-offset-4 hover:decoration-verde-claro"
              >
                ntfy.sh
              </a>{" "}
              (open source).
            </span>
          </p>
          <p>Deixe a aba aberta e configure o som do jeito que preferir.</p>
        </div>
      </footer>

      <Toaster
        theme="dark"
        position="top-center"
        toastOptions={{
          style: {
            background: "#12241a",
            border: "1px solid rgb(190 242 208 / 0.2)",
            color: "#f2f7f2",
            borderRadius: "20px",
            fontFamily: "var(--font-fim-sans), system-ui, sans-serif",
            fontWeight: 600,
          },
        }}
      />
    </div>
  )
}
