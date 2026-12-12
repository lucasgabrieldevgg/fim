"use client"

import { useEffect, useState } from "react"
import {
  ArrowRight,
  BellRing,
  BotMessageSquare,
  Dices,
  ListChecks,
  ShieldCheck,
  Smartphone,
  TriangleAlert,
} from "lucide-react"
import { toast } from "sonner"
import { generateCode, isValidCode } from "@/lib/fim-shared"
import { CopyButton } from "./copy-button"
import { Btn, Exclamacao } from "./primitives"

const CODES_KEY = "fim-codes"

const PASSOS = [
  {
    titulo: "Abra o painel",
    texto:
      "Gere seu código e deixe a aba do painel aberta. Ative as notificações do sistema e escolha entre o ding curto e o alarme contínuo. Pode fechar os olhos que a gente grita por você.",
  },
  {
    titulo: "Configure o agente",
    texto:
      "Copie as instruções prontas e cole nas regras do seu agente (Claude, Cursor, etc.). Elas mandam a IA enviar um POST REST simples como última ação da tarefa, com o título que ela quiser.",
  },
  {
    titulo: "Receba o aviso",
    texto:
      "A IA termina, a requisição sai, o painel notifica na hora e toca o alarme (se ativado). Com o app ntfy no celular, você recebe push mesmo longe do computador.",
  },
]

const SELOS = [
  { Icone: BellRing, texto: "Notificação + título customizado" },
  { Icone: ListChecks, texto: "Histórico de avisos" },
  { Icone: BotMessageSquare, texto: "Feito para qualquer agente REST" },
  { Icone: Smartphone, texto: "Instala como app no celular" },
  { Icone: ShieldCheck, texto: "Sem login, sem rastreamento" },
]

export function Landing({ navigate }: { navigate: (to: string) => void }) {
  const [code, setCode] = useState("")
  const [recent, setRecent] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    // lê o localStorage fora do fluxo síncrono do efeito (evita render em cascata)
    const id = setTimeout(() => {
      if (!alive) return
      try {
        const saved = JSON.parse(localStorage.getItem(CODES_KEY) ?? "[]")
        if (alive && Array.isArray(saved)) setRecent(saved.slice(0, 4))
      } catch {}
    }, 0)
    return () => {
      alive = false
      clearTimeout(id)
    }
  }, [])

  const remember = (c: string) => {
    try {
      const cur = JSON.parse(localStorage.getItem(CODES_KEY) ?? "[]") as string[]
      const next = [c, ...cur.filter((x) => x !== c)].slice(0, 6)
      localStorage.setItem(CODES_KEY, JSON.stringify(next))
    } catch {}
  }

  const openPanel = (c: string) => {
    if (!isValidCode(c)) {
      setError("O código precisa ter de 4 a 64 caracteres (letras, números, - ou _).")
      return
    }
    setError(null)
    remember(c)
    fetch("/api/codes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: c }),
    }).catch(() => {})
    navigate(`#/painel/${c}`)
  }

  const gen = () => {
    const c = generateCode()
    setCode(c)
    setError(null)
    toast.success("Código gerado! Anote ou guarde este painel nos favoritos.")
  }

  return (
    <div className="overflow-x-clip">
      {/* Herói: tipografia gigante + a logo como personagem */}
      <div className="mx-auto grid w-full max-w-5xl items-center gap-10 px-4 pb-14 pt-12 sm:px-6 sm:pt-16 lg:grid-cols-[1fr_auto] lg:gap-16">
        <div className="fim-sobe">
          <h1 className="text-balance text-[2.75rem] font-extrabold leading-[0.98] tracking-[-0.03em] text-tinta sm:text-6xl lg:text-7xl">
            Seu agente de IA terminou
            <Exclamacao className="ml-2 align-baseline text-[0.92em]" />
            <span className="mt-2 block text-verde-claro">
              Você fica sabendo na hora.
            </span>
          </h1>
          <p className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-nevoa sm:text-xl">
            Deixe esta aba aberta, passe as instruções para o seu agente e vá fazer
            outra coisa. Quando a tarefa acabar, o agente envia uma requisição REST e
            o app toca o aviso na hora, com título definido pela própria IA e, se você
            quiser, um alarme sonoro.
          </p>
          <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-base font-bold text-tinta">
            Gratuito
            <span aria-hidden className="size-2 rounded-full bg-verde" />
            Sem cadastro
            <span aria-hidden className="size-2 rounded-full bg-verde" />
            Push via ntfy.sh
          </p>
        </div>
        <div className="fim-sobe fim-sobe-1 relative mx-auto lg:mx-0">
          <img
            src="/icon-512.png"
            alt="Logo do Fim!: exclamação branca com ponto verde sobre fundo preto"
            width={512}
            height={512}
            className="w-56 rotate-3 rounded-[44px] border border-linha shadow-[0_32px_64px_-24px_rgb(34_197_94/0.35)] sm:w-72 lg:w-80"
          />
          <span
            aria-hidden
            className="ponto-cai absolute -bottom-4 -left-4 flex size-16 items-center justify-center rounded-full bg-verde text-3xl font-extrabold text-verde-fundo shadow-[0_16px_32px_-12px_rgb(34_197_94/0.7)]"
          >
            !
          </span>
        </div>
      </div>

      {/* Canal: a peça central, grande e tátil */}
      <div className="mx-auto w-full max-w-5xl px-4 sm:px-6">
        <section
          aria-labelledby="titulo-canal"
          className="fim-sobe fim-sobe-1 rounded-[28px] border border-linha bg-mata p-6 sm:p-8"
        >
          <h2
            id="titulo-canal"
            className="text-3xl font-extrabold tracking-[-0.02em] text-tinta sm:text-4xl"
          >
            Crie ou abra seu canal<span aria-hidden className="text-verde">!</span>
          </h2>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-nevoa sm:text-lg">
            O código é o nome do seu canal de avisos e também a sua chave secreta. Quem
            tiver o código consegue enviar avisos para você, então prefira o código
            gerado automaticamente.
          </p>

          <label
            htmlFor="codigo-canal"
            className="mt-7 block text-base font-bold text-tinta"
          >
            Código do canal
          </label>
          <div className="mt-2.5 flex flex-col gap-3 lg:flex-row">
            <input
              id="codigo-canal"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "codigo-erro" : "codigo-ajuda"}
              value={code}
              onChange={(e) => {
                setCode(e.target.value)
                setError(null)
              }}
              onKeyDown={(e) => e.key === "Enter" && openPanel(code.trim())}
              placeholder="fim-xxxxxxxxxxxx"
              maxLength={64}
              className={`min-h-14 flex-1 rounded-full border-2 bg-noite px-6 font-mono text-lg text-tinta placeholder:text-musgo ${
                error ? "border-red-400" : "border-linha"
              }`}
            />
            <div className="flex flex-wrap gap-3">
              <Btn variant="contorno" onClick={gen} className="min-h-14 flex-1 px-6 text-lg lg:flex-none">
                <Dices className="size-5" aria-hidden />
                Gerar código
              </Btn>
              {code.trim() && (
                <CopyButton
                  text={code.trim()}
                  className="min-h-14 flex-1 px-6 text-lg lg:flex-none"
                />
              )}
              <Btn
                onClick={() => openPanel(code.trim())}
                className="min-h-14 flex-1 px-7 text-lg lg:flex-none"
              >
                Abrir painel
                <ArrowRight className="size-5" aria-hidden />
              </Btn>
            </div>
          </div>

          {error ? (
            <p
              id="codigo-erro"
              role="alert"
              className="mt-4 flex items-start gap-2 text-base font-semibold text-perigo"
            >
              <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden />
              {error}
            </p>
          ) : (
            <p id="codigo-ajuda" className="mt-4 text-base text-nevoa">
              De 4 a 64 caracteres: letras, números, hífen ou sublinhado.
            </p>
          )}

          {recent.length > 0 && (
            <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-linha pt-6">
              <span className="text-base font-bold text-tinta">Seus canais recentes</span>
              {recent.map((c) => (
                <button
                  key={c}
                  onClick={() => openPanel(c)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-linha bg-noite px-4 font-mono text-base text-verde-claro transition-colors hover:border-verde"
                >
                  <span aria-hidden className="size-2 rounded-full bg-verde" />
                  {c}
                </button>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Faixa verde: o grito da marca passando */}
      <div aria-hidden className="mt-16 -rotate-1 scale-[1.03] overflow-hidden bg-verde py-3">
        <div className="fim-faixa-trilho flex w-max whitespace-nowrap text-xl font-extrabold uppercase tracking-wide text-verde-fundo">
          {[0, 1].map((copia) => (
            <span key={copia} className="flex">
              {Array.from({ length: 6 }).map((_, i) => (
                <span key={i} className="flex items-center">
                  <span className="px-4">Terminou!</span>
                  <span className="size-2.5 rounded-full bg-verde-fundo" />
                  <span className="px-4">Avisou!</span>
                  <span className="size-2.5 rounded-full bg-verde-fundo" />
                  <span className="px-4">Fim!</span>
                  <span className="size-2.5 rounded-full bg-verde-fundo" />
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      {/* Passos: linhas grandes com número vazado, sem grade de cards */}
      <div className="mx-auto w-full max-w-5xl px-4 py-16 sm:px-6">
        <ol>
          {PASSOS.map((passo, i) => (
            <li
              key={passo.titulo}
              className="grid gap-2 border-t border-linha py-8 first:border-t-0 first:pt-0 sm:grid-cols-[auto_1fr] sm:gap-8"
            >
              <span
                aria-hidden
                className="numero-vazado text-7xl font-extrabold leading-none sm:text-8xl"
              >
                {i + 1}
              </span>
              <div className="max-w-2xl">
                <h3 className="text-2xl font-extrabold tracking-[-0.01em] text-tinta sm:text-3xl">
                  {passo.titulo}
                  <span aria-hidden className="text-verde">!</span>
                </h3>
                <p className="mt-2 text-base leading-relaxed text-nevoa sm:text-lg">
                  {passo.texto}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-3 border-t border-linha pt-8 text-base font-semibold text-nevoa">
          {SELOS.map(({ Icone, texto }) => (
            <li key={texto} className="flex items-center gap-2.5">
              <Icone className="size-5 text-verde" aria-hidden />
              {texto}
            </li>
          ))}
        </ul>

        <div className="mt-10">
          <Btn
            variant="contorno"
            onClick={() => navigate("#/como-funciona")}
            className="min-h-14 px-7 text-lg"
          >
            Ver como funciona em detalhes (celular, APK, deploy)
            <ArrowRight className="size-5" aria-hidden />
          </Btn>
        </div>
      </div>
    </div>
  )
}
