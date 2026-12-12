"use client"

import { useEffect, useRef, useState } from "react"
import {
  ArrowRight,
  BellRing,
  BotMessageSquare,
  KeyRound,
  ListChecks,
  ShieldCheck,
  Sparkles,
  Smartphone,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { toast } from "sonner"
import { generateCode, isValidCode } from "@/lib/fim-shared"
import { CopyButton } from "./copy-button"

const CODES_KEY = "fim-codes"

export function Landing({ navigate }: { navigate: (to: string) => void }) {
  const [code, setCode] = useState("")
  const [recent, setRecent] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)

  // Cascata no scroll (IO) + tilt/magnético só em ponteiro fino.
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduced || !("IntersectionObserver" in window)) return
    root.classList.add("fim-motion")
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          e.target.classList.add("is-in")
          io.unobserve(e.target)
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -4% 0px" },
    )
    root.querySelectorAll("[data-reveal]").forEach((el, i) => {
      ;(el as HTMLElement).style.setProperty("--i", String(i % 4))
      io.observe(el)
    })
    return () => io.disconnect()
  }, [])

  const tilt = (e: React.PointerEvent) => {
    const el = cardRef.current
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    el.style.transform = `perspective(1000px) rotateX(${(-y * 3).toFixed(2)}deg) rotateY(${(x * 3).toFixed(2)}deg) translateY(-2px)`
  }
  const untilt = () => {
    if (cardRef.current) cardRef.current.style.transform = ""
  }
  const magnet = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const r = e.currentTarget.getBoundingClientRect()
    const x = Math.max(-6, Math.min(6, (e.clientX - r.left - r.width / 2) * 0.18))
    const y = Math.max(-4, Math.min(4, (e.clientY - r.top - r.height / 2) * 0.22))
    e.currentTarget.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`
  }
  const unmagnet = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.style.transform = ""
  }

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
    <div ref={rootRef} className="mx-auto w-full max-w-5xl px-4 py-10 sm:py-16">
      {/* Hero — assimétrico: headline em linhas + o aviso encenado */}
      <div className="fim-hero grid items-center gap-10 lg:grid-cols-[1.12fr_.88fr]">
        <div>
          <Badge
            variant="outline"
            className="fim-rise gap-1.5 border-emerald-800 bg-emerald-950/40 text-emerald-400"
          >
            <span className="fim-live-dot" aria-hidden="true" />
            <Sparkles className="size-3.5" />
            Gratuito • sem cadastro • push via ntfy.sh
          </Badge>
          <h1 className="mt-6 text-5xl font-extrabold leading-[0.98] tracking-tight text-zinc-50 sm:text-6xl lg:text-[4.35rem]">
            <span className="fim-line"><span>Seu agente</span></span>
            <span className="fim-line fim-line-2"><span>de IA <span className="fim-done text-emerald-400">terminou.</span></span></span>
            <span className="fim-line fim-line-3"><span>Você fica sabendo na hora.</span></span>
          </h1>
          <p className="fim-hero-sub mt-6 max-w-[52ch] text-pretty text-lg leading-relaxed text-zinc-400">
            Deixe esta aba aberta, passe as instruções para o seu agente e vá fazer outra
            coisa. Quando a tarefa acabar, o agente envia uma requisição REST e o app toca
            o aviso na hora, com título definido pela própria IA e, se você quiser, um
            alarme sonoro.
          </p>
        </div>

        {/* O momento Fim!: trabalhando… ding! aviso na tela (exemplo) */}
        <div className="fim-scene relative" aria-hidden="true">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5 shadow-[0_32px_80px_-32px_rgba(16,185,129,.35)]">
            <div className="flex items-center gap-2 border-b border-zinc-800 pb-4">
              <span className="size-2.5 rounded-full bg-zinc-700" />
              <span className="size-2.5 rounded-full bg-zinc-700" />
              <span className="size-2.5 rounded-full bg-emerald-500" />
              <span className="ml-2 font-mono text-xs text-zinc-500">seu-agente · tarefa longa</span>
            </div>
            <p className="fim-working mt-5 font-mono text-sm text-zinc-400">
              trabalhando
              <span className="fim-dot">.</span>
              <span className="fim-dot">.</span>
              <span className="fim-dot">.</span>
            </p>
            <div className="fim-toast mt-4 flex items-start gap-3 rounded-xl border border-emerald-800 bg-emerald-950/50 p-4">
              <span className="relative mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-500">
                <span className="fim-ring absolute inset-0 rounded-full border-2 border-emerald-400" />
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="#09090b" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <path className="fim-check-path" d="M4.5 12.5 9.5 17.5 19.5 6.5" />
                </svg>
              </span>
              <span>
                <span className="block font-semibold text-zinc-50">Tarefa concluída!</span>
                <span className="mt-0.5 block text-sm text-zinc-400">
                  Título definido pela IA · aviso enviado agora
                </span>
              </span>
              <span className="ml-auto font-mono text-[11px] text-emerald-400">agora</span>
            </div>
            <p className="mt-4 font-mono text-[11px] uppercase tracking-[.18em] text-zinc-600">
              exemplo de aviso
            </p>
          </div>
        </div>
      </div>

      {/* Marquee da marca */}
      <div className="fim-marquee mt-14 border-y border-zinc-800/80 py-3" aria-hidden="true">
        <div className="fim-marquee-track text-sm font-extrabold uppercase tracking-[.22em] text-zinc-500">
          {[0, 1].map((n) => (
            <span key={n}>
              Terminou <b className="text-emerald-400">✓</b>&nbsp;&nbsp;Você sabe na hora{" "}
              <b className="text-emerald-400">✓</b>&nbsp;&nbsp;Sem cadastro{" "}
              <b className="text-emerald-400">✓</b>&nbsp;&nbsp;Push no celular{" "}
              <b className="text-emerald-400">✓</b>&nbsp;&nbsp;Qualquer agente REST{" "}
              <b className="text-emerald-400">✓</b>
            </span>
          ))}
        </div>
      </div>

      {/* Entrada de código */}
      <div ref={cardRef} onPointerMove={tilt} onPointerLeave={untilt}>
      <Card className="fim-card fim-rise fim-rise-1 mt-10 border-zinc-800 bg-zinc-900">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <KeyRound className="size-5 text-emerald-400" />
            Crie ou abra seu canal
          </CardTitle>
          <CardDescription>
            O código é o nome do seu canal de avisos e também a sua chave secreta.
            Quem tiver o código consegue enviar avisos para você, então prefira o código
            gerado automaticamente.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <label htmlFor="codigo-canal" className="text-sm font-medium text-zinc-200">
            Código do canal
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Input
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
              className="h-11 flex-1 border-zinc-700 bg-zinc-950 font-mono"
              maxLength={64}
            />
            <div className="flex gap-3">
              <Button variant="outline" onClick={gen} className="h-11 flex-1 border-zinc-700 sm:flex-none">
                Gerar código
              </Button>
              {code.trim() && (
                <CopyButton
                  text={code.trim()}
                  variant="outline"
                  className="h-11 flex-1 border-zinc-700 bg-zinc-950 sm:flex-none"
                />
              )}
              <Button
                onClick={() => openPanel(code.trim())}
                onPointerMove={magnet}
                onPointerLeave={unmagnet}
                className="fim-fill h-11 flex-1 bg-emerald-500 font-semibold text-zinc-950 hover:bg-emerald-500 sm:flex-none"
              >
                Abrir painel <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" />
              </Button>
            </div>
          </div>
          {error ? (
            <p id="codigo-erro" role="alert" className="text-sm text-red-300">
              {error}
            </p>
          ) : (
            <p id="codigo-ajuda" className="text-sm text-zinc-400">
              De 4 a 64 caracteres: letras, números, hífen ou sublinhado.
            </p>
          )}
          {recent.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-[13px] text-zinc-400">Seus canais recentes:</span>
              {recent.map((c) => (
                <button
                  key={c}
                  onClick={() => openPanel(c)}
                  className="inline-flex min-h-11 items-center rounded-full border border-zinc-700 bg-zinc-950 px-4 font-mono text-sm text-emerald-300 transition-[border-color,background-color,transform] duration-150 hover:border-emerald-500 hover:bg-emerald-950/40 active:scale-[0.98]"
                >
                  {c}
                </button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
      </div>

      {/* Passos */}
      <ol className="fim-steps relative mt-14 space-y-10 border-l border-zinc-800 pl-8">
        <li className="relative" data-reveal>
          <span className="fim-step-num absolute -left-[41px] flex size-8 items-center justify-center rounded-full border border-emerald-800 bg-zinc-950 text-sm font-bold text-emerald-400">
            1
          </span>
          <h3 className="text-lg font-semibold text-zinc-100">Abra o painel</h3>
          <p className="mt-1 max-w-[62ch] text-sm leading-relaxed text-zinc-400">
            Gere seu código e deixe a aba do painel aberta. Ative as notificações do
            sistema e escolha entre o ding curto e o alarme contínuo. Pode fechar os
            olhos que a gente grita por você.
          </p>
        </li>
        <li className="relative" data-reveal>
          <span className="fim-step-num absolute -left-[41px] flex size-8 items-center justify-center rounded-full border border-emerald-800 bg-zinc-950 text-sm font-bold text-emerald-400">
            2
          </span>
          <h3 className="text-lg font-semibold text-zinc-100">Configure o agente</h3>
          <p className="mt-1 max-w-[62ch] text-sm leading-relaxed text-zinc-400">
            Copie as instruções prontas e cole nas regras do seu agente (Claude, Cursor,
            etc.). Elas mandam a IA enviar um POST REST simples como última ação da
            tarefa, com o título que ela quiser.
          </p>
        </li>
        <li className="relative" data-reveal>
          <span className="fim-step-num absolute -left-[41px] flex size-8 items-center justify-center rounded-full border border-emerald-800 bg-zinc-950 text-sm font-bold text-emerald-400">
            3
          </span>
          <h3 className="text-lg font-semibold text-zinc-100">Receba o aviso</h3>
          <p className="mt-1 max-w-[62ch] text-sm leading-relaxed text-zinc-400">
            A IA termina, a requisição sai, o painel notifica na hora e toca o alarme (se
            ativado). Com o app ntfy no celular, você recebe push mesmo longe do
            computador.
          </p>
        </li>
      </ol>

      {/* Selos */}
      <div data-reveal className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-zinc-400">
        <span className="flex items-center gap-2">
          <BellRing className="size-4 text-emerald-500" /> Notificação + título customizado
        </span>
        <span className="flex items-center gap-2">
          <ListChecks className="size-4 text-emerald-500" /> Histórico de avisos
        </span>
        <span className="flex items-center gap-2">
          <BotMessageSquare className="size-4 text-emerald-500" /> Feito para qualquer agente REST
        </span>
        <span className="flex items-center gap-2">
          <Smartphone className="size-4 text-emerald-500" /> Instala como app no celular
        </span>
        <span className="flex items-center gap-2">
          <ShieldCheck className="size-4 text-emerald-500" /> Sem login, sem rastreamento
        </span>
      </div>

      <div className="mt-8 text-center">
        <Button
          variant="link"
          className="fim-link h-auto min-h-11 whitespace-normal px-2 text-center text-emerald-400 hover:no-underline"
          onClick={() => navigate("#/como-funciona")}
        >
          Ver como funciona em detalhes (celular, APK, deploy) <ArrowRight className="size-4" />
        </Button>
      </div>
    </div>
  )
}
