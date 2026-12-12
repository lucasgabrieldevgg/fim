"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import {
  AlarmClock,
  BellOff,
  BellRing,
  CircleCheck,
  Loader2,
  MonitorSmartphone,
  RadioTower,
  Send,
  Trash2,
  Volume2,
  VolumeX,
} from "lucide-react"
import { toast } from "sonner"
import { AlarmEngine } from "@/lib/audio"
import {
  buildAgentInstructions,
  generateCode,
  SOUND_MODES,
  type SoundMode,
} from "@/lib/fim-shared"
import { CopyButton } from "./copy-button"
import { Btn, Exclamacao } from "./primitives"

type Item = { key: string; title: string; message: string; at: number }

type Status = "conectando" | "tempo-real" | "alternativo"

type WakeLockSentinelLike = { release: () => Promise<void>; released: boolean }
type WakeLockApi = { request: (type: "screen") => Promise<WakeLockSentinelLike> }

const historyKey = (code: string) => `fim-hist-${code}`
const SOUND_KEY = "fim-sound"

// Ritmos do painel: verificação alternativa, teto do alarme e limites de histórico
const POLL_INTERVAL_MS = 5000
const ALARM_AUTOSTOP_MS = 120_000
// O mesmo aviso chega pelo SSE (~1 s) e pelo polling (até 5 s): a assinatura
// título+mensagem compara a HORA DA MENSAGEM, não o momento da chegada — assim a
// duplicação entre canais é filtrada (mesma msg tem at quase igual) e avisos
// legítimos repetidos (at novo) continuam passando.
const SIG_WINDOW_MS = 30_000
const SIG_MAP_MAX = 300
const SIG_PRUNE_MS = 600_000
const HISTORY_CAP = 50
const LOCAL_HISTORY_CAP = 30
const SEED_LIMIT = 20
const POLL_LIMIT = 15

function relativeTime(at: number): string {
  const diff = Date.now() - at
  if (diff < 15_000) return "agora"
  if (diff < 60_000) return `há ${Math.floor(diff / 1000)} s`
  if (diff < 3_600_000) return `há ${Math.floor(diff / 60_000)} min`
  if (diff < 86_400_000) return `há ${Math.floor(diff / 3_600_000)} h`
  return new Date(at).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })
}

export function Panel({ code }: { code: string }) {
  const [status, setStatus] = useState<Status>("conectando")
  const [items, setItems] = useState<Item[]>([])
  const [current, setCurrent] = useState<Item | null>(null)
  const [ringing, setRinging] = useState(false)
  // Lido do localStorage no estado inicial: o modo salvo já vale no primeiro render,
  // e não há setState síncrono dentro do efeito de mount.
  const [soundMode, setSoundMode] = useState<SoundMode>(() => {
    if (typeof window === "undefined") return "ding"
    const saved = localStorage.getItem(SOUND_KEY)
    return saved === "alarme" || saved === "mudo" ? saved : "ding"
  })
  const [permission, setPermission] = useState<NotificationPermission>(() =>
    typeof Notification === "undefined" ? "default" : Notification.permission
  )
  const [wakeLockOn, setWakeLockOn] = useState(false)
  const [testing, setTesting] = useState(false)

  const engineRef = useRef<AlarmEngine | null>(null)
  const esRef = useRef<EventSource | null>(null)
  const pollTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const seenKeysRef = useRef<Set<string>>(new Set())
  const seenSigsRef = useRef<Map<string, number>>(new Map())
  const mountedAtRef = useRef<number>(Date.now())
  const autoStopRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const flashRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const wakeLockRef = useRef<WakeLockSentinelLike | null>(null)
  const soundModeRef = useRef<SoundMode>("ding")
  const dialogRef = useRef<HTMLDialogElement | null>(null)

  const instructions = buildAgentInstructions(
    typeof window === "undefined" ? "" : window.location.origin,
    code
  )

  // Dedupe por id (canal ntfy vs banco) e por assinatura título+mensagem+hora
  const isDup = useCallback((key: string, sig: string, at: number) => {
    if (seenKeysRef.current.has(key)) return true
    const lastAt = seenSigsRef.current.get(sig)
    if (lastAt !== undefined && Math.abs(at - lastAt) < SIG_WINDOW_MS) return true
    seenKeysRef.current.add(key)
    seenSigsRef.current.set(sig, at)
    if (seenSigsRef.current.size > SIG_MAP_MAX) {
      const cutoff = Date.now() - SIG_PRUNE_MS
      for (const [s, t] of seenSigsRef.current) {
        if (t < cutoff) seenSigsRef.current.delete(s)
      }
    }
    return false
  }, [])

  const fireEffects = useCallback((title: string, message: string) => {
    // 1) notificação do sistema
    try {
      if (typeof Notification !== "undefined" && Notification.permission === "granted") {
        const n = new Notification(title, {
          body: message || "Seu agente de IA terminou a tarefa.",
          icon: "/icon-192.png",
          tag: "fim-notificacao",
        })
        n.onclick = () => window.focus()
      }
    } catch {
      /* ambiente sem Notification */
    }

    // 2) som
    const mode = soundModeRef.current
    if (mode === "ding") {
      engineRef.current?.ding()
    } else if (mode === "alarme") {
      engineRef.current?.startAlarm()
      setRinging(true)
      if (autoStopRef.current) clearTimeout(autoStopRef.current)
      autoStopRef.current = setTimeout(() => setRinging(false), ALARM_AUTOSTOP_MS)
    }
  }, [])

  const stopRinging = useCallback(() => {
    engineRef.current?.stopAlarm()
    setRinging(false)
    if (autoStopRef.current) {
      clearTimeout(autoStopRef.current)
      autoStopRef.current = null
    }
  }, [])

  const ingest = useCallback(
    (item: Item, live: boolean) => {
      const sig = `${item.title}||${item.message}`
      if (isDup(item.key, sig, item.at)) return
      setItems((prev) => [item, ...prev].slice(0, HISTORY_CAP))
      setCurrent(item)
      if (live && item.at >= mountedAtRef.current) {
        fireEffects(item.title, item.message)
      }
    },
    [fireEffects, isDup]
  )

  useEffect(() => {
    let alive = true
    mountedAtRef.current = Date.now()
    seenKeysRef.current = new Set()
    seenSigsRef.current = new Map()
    engineRef.current = new AlarmEngine()

    // modo de som: o estado já nasceu com o valor salvo; só o ref precisa dele
    soundModeRef.current = soundMode

    // histórico local entra de uma vez (um único setState), antes de qualquer fetch
    setTimeout(() => {
      try {
        const savedLocally = JSON.parse(
          localStorage.getItem(historyKey(code)) ?? "[]"
        ) as Item[]
        if (!Array.isArray(savedLocally) || !alive) return
        const older = savedLocally.filter(
          (it) => !isDup(it.key, `${it.title}||${it.message}`, it.at)
        )
        if (older.length) setItems((prev) => [...older, ...prev].slice(0, HISTORY_CAP))
      } catch {
        /* localStorage indisponível */
      }
    }, 0)

    // seed do servidor (mais antigo primeiro para o mais novo ficar no topo)
    fetch(`/api/history?code=${encodeURIComponent(code)}&limit=${SEED_LIMIT}`, {
      cache: "no-store",
    })
      .then((r) => r.json())
      .then((payload) => {
        if (!payload?.ok || !Array.isArray(payload.items)) return
        for (const row of [...payload.items].reverse()) {
          const at = Date.parse(row.createdAt)
          ingest(
            { key: `db:${row.id}`, title: row.title, message: row.message, at },
            false
          )
        }
      })
      .catch(() => {
        /* sem seed agora: o polling preenche a lista em segundos */
      })

    // registra o código para o painel saber que o canal existe
    fetch("/api/codes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    }).catch(() => {
      /* melhor esforço: o canal funciona mesmo sem registro local */
    })

    // desbloqueia áudio no primeiro clique
    const unlock = () => engineRef.current?.unlock()
    window.addEventListener("pointerdown", unlock, { once: true })

    // SSE em tempo real no ntfy.sh (CORS liberado no servidor deles)
    let cancelled = false
    const connectSSE = () => {
      if (cancelled) return
      try {
        const es = new EventSource(`https://ntfy.sh/${encodeURIComponent(code)}/sse`)
        esRef.current = es
        es.onopen = () => setStatus("tempo-real")
        es.onerror = () => {
          // o EventSource reconecta sozinho; o polling cobre no intervalo
          setStatus((s) => (s === "tempo-real" ? "alternativo" : s))
        }
        es.onmessage = (ev) => {
          try {
            const ntfyEvent = JSON.parse(ev.data) as {
              id?: string
              event?: string
              title?: string
              message?: string
              time?: number
            }
            if (ntfyEvent.event !== "message") return
            ingest(
              {
                key: `ntfy:${ntfyEvent.id ?? `${ntfyEvent.time}-${ntfyEvent.title}`}`,
                title: ntfyEvent.title || "Tarefa concluída",
                message: ntfyEvent.message || "",
                at: (ntfyEvent.time ?? Math.floor(Date.now() / 1000)) * 1000,
              },
              true
            )
          } catch {
            /* linha keepalive ou payload parcial: ignorar */
          }
        }
      } catch {
        setStatus("alternativo")
      }
    }
    connectSSE()

    // polling no nosso banco (caminho principal, independe do ntfy)
    const poll = async () => {
      try {
        const r = await fetch(
          `/api/history?code=${encodeURIComponent(code)}&limit=${POLL_LIMIT}`,
          { cache: "no-store" }
        )
        const payload = await r.json()
        if (payload?.ok && Array.isArray(payload.items)) {
          for (const row of [...payload.items].reverse()) {
            const at = Date.parse(row.createdAt)
            ingest(
              { key: `db:${row.id}`, title: row.title, message: row.message, at },
              true
            )
          }
        }
        setStatus((s) => (s === "conectando" ? "alternativo" : s))
      } catch {
        setStatus((s) => (s === "conectando" ? "alternativo" : s))
      }
    }
    void poll()
    pollTimerRef.current = setInterval(poll, POLL_INTERVAL_MS)

    // permissão de notificação: o estado já nasceu com o valor atual da API,
    // e o clique em "ativar" é que muda a permissão dali em diante

    return () => {
      alive = false
      cancelled = true
      esRef.current?.close()
      esRef.current = null
      if (pollTimerRef.current) clearInterval(pollTimerRef.current)
      engineRef.current?.stopAlarm()
      if (autoStopRef.current) clearTimeout(autoStopRef.current)
      if (flashRef.current) clearInterval(flashRef.current)
      wakeLockRef.current?.release().catch(() => {})
      wakeLockRef.current = null
      document.title = "Fim! — o aviso de tarefa concluída do seu agente de IA"
    }
  }, [code])

  useEffect(() => {
    try {
      localStorage.setItem(
        historyKey(code),
        JSON.stringify(items.slice(0, LOCAL_HISTORY_CAP))
      )
    } catch {
      /* armazenamento cheio ou bloqueado: o painel segue funcionando em memória */
    }
  }, [items, code])

  useEffect(() => {
    if (ringing) {
      const original = document.title
      let flip = false
      flashRef.current = setInterval(() => {
        flip = !flip
        document.title = flip ? "ALARME: tarefa concluída — Fim!" : original
      }, 900)
      return () => {
        if (flashRef.current) clearInterval(flashRef.current)
        document.title = original
      }
    }
  }, [ringing])

  useEffect(() => {
    const nav = navigator as Navigator & { wakeLock?: WakeLockApi }
    const sync = async () => {
      if (!nav.wakeLock) return
      if (wakeLockOn && document.visibilityState === "visible") {
        if (!wakeLockRef.current || wakeLockRef.current.released) {
          try {
            wakeLockRef.current = await nav.wakeLock.request("screen")
          } catch {
            /* usuário ou navegador recusou; a tela pode apagar normalmente */
          }
        }
      } else if (!wakeLockOn && wakeLockRef.current && !wakeLockRef.current.released) {
        await wakeLockRef.current.release().catch(() => {})
        wakeLockRef.current = null
      }
    }
    void sync()
    const onVis = () => void sync()
    document.addEventListener("visibilitychange", onVis)
    return () => document.removeEventListener("visibilitychange", onVis)
  }, [wakeLockOn])

  const askPermission = async () => {
    if (typeof Notification === "undefined") {
      toast.error("Este navegador não suporta notificações do sistema.")
      return
    }
    const p = await Notification.requestPermission()
    setPermission(p)
    if (p === "granted") toast.success("Notificações do sistema ativadas")
    else if (p === "denied") toast.error("Permissão bloqueada nas configurações do navegador")
  }

  const changeSound = (v: string) => {
    const mode = v as SoundMode
    setSoundMode(mode)
    soundModeRef.current = mode
    try {
      localStorage.setItem(SOUND_KEY, mode)
    } catch {
      /* preferência de som é opcional */
    }
    engineRef.current?.unlock()
    if (mode === "ding") engineRef.current?.ding()
    if (mode === "mudo") stopRinging()
  }

  const sendTest = async () => {
    setTesting(true)
    engineRef.current?.unlock()
    try {
      const r = await fetch("/api/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          title: "Teste do Fim!",
          message:
            "Se voce recebeu este aviso, o canal esta funcionando. Pode passar as instrucoes para o seu agente de IA.",
        }),
      })
      const resultado = await r.json()
      if (resultado?.ok) {
        toast.success(
          resultado.relayed
            ? "Teste enviado! Push no ntfy.sh OK e aviso no painel em instantes."
            : "Teste registrado! O painel vai tocar em alguns segundos (polling)."
        )
      } else {
        toast.error(resultado?.error ?? "Falha no teste")
      }
    } catch {
      toast.error("Falha de rede no teste")
    } finally {
      setTesting(false)
    }
  }

  const clearHistory = async () => {
    setItems([])
    setCurrent(null)
    try {
      localStorage.removeItem(historyKey(code))
    } catch {}
    fetch(`/api/history?code=${encodeURIComponent(code)}`, {
      method: "DELETE",
    }).catch(() => {
      /* o histórico local já foi limpo; o do servidor pode permanecer */
    })
    toast.success("Histórico limpo")
  }

  const somIcones: Record<SoundMode, typeof Volume2> = {
    ding: Volume2,
    alarme: AlarmClock,
    mudo: VolumeX,
  }
  const somRotulos: Record<SoundMode, string> = {
    ding: "Ding curto",
    alarme: "Alarme contínuo",
    mudo: "Sem som",
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-8 sm:px-6 sm:py-10">
      {/* Cabeçalho do canal: código gigante + status vivo */}
      <section
        aria-labelledby="titulo-canal-painel"
        className="fim-sobe rounded-[28px] border border-linha bg-mata p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h1
              id="titulo-canal-painel"
              className="text-base font-bold text-nevoa"
            >
              Seu canal<span aria-hidden className="text-verde">!</span>
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <code className="max-w-full break-all rounded-full border-2 border-linha bg-noite px-5 py-2.5 font-mono text-xl font-bold text-verde-claro sm:text-2xl">
                {code}
              </code>
              <CopyButton text={code} aria-label="Copiar código" />
            </div>
          </div>
          <p role="status" aria-live="polite" className="min-w-0 max-w-full">
            {status === "tempo-real" ? (
              <span className="flex min-h-11 max-w-full items-center gap-2.5 rounded-3xl bg-mata-3 px-4 py-2 text-base font-bold leading-snug sm:rounded-full text-verde-claro">
                <span aria-hidden className="fim-pulso size-3 shrink-0 rounded-full bg-verde" />
                Tempo real
              </span>
            ) : status === "alternativo" ? (
              <span className="flex min-h-11 max-w-full items-center gap-2.5 rounded-3xl bg-mata-3 px-4 py-2 text-base font-bold leading-snug sm:rounded-full text-alerta">
                <RadioTower className="size-5 shrink-0" aria-hidden />
                Modo alternativo (verificando a cada 5 s)
              </span>
            ) : (
              <span className="flex min-h-11 max-w-full items-center gap-2.5 rounded-3xl bg-mata-3 px-4 py-2 text-base font-bold leading-snug sm:rounded-full text-nevoa">
                <Loader2 className="size-5 shrink-0 motion-safe:animate-spin" aria-hidden />
                Conectando...
              </span>
            )}
          </p>
        </div>

        {/* Controles: notificações, som, tela ligada, teste */}
        <div className="mt-7 space-y-6 border-t border-linha pt-7">
          <fieldset>
            <legend className="flex items-center gap-2 text-base font-bold text-tinta">
              <Volume2 className="size-5 text-verde" aria-hidden />
              Som do aviso
            </legend>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
              {SOUND_MODES.map((m) => {
                const Icone = somIcones[m.value]
                const ativo = soundMode === m.value
                return (
                  <label
                    key={m.value}
                    className={`flex min-h-14 cursor-pointer items-center justify-center gap-2.5 rounded-full border-2 px-4 py-3 text-center text-base font-bold transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-[3px] has-[:focus-visible]:outline-verde-claro ${
                      ativo
                        ? "border-verde bg-verde text-verde-fundo"
                        : "border-linha bg-noite text-nevoa hover:border-verde hover:text-tinta"
                    }`}
                  >
                    <input
                      type="radio"
                      name="modo-som"
                      value={m.value}
                      checked={ativo}
                      onChange={() => changeSound(m.value)}
                      className="sr-only"
                    />
                    <Icone className="size-5 shrink-0" aria-hidden />
                    {somRotulos[m.value]}
                  </label>
                )
              })}
            </div>
            {soundMode === "alarme" && (
              <p className="mt-2.5 text-base text-nevoa">
                O alarme toca sem parar até você desligar no botão que aparece aqui.
              </p>
            )}
          </fieldset>

          <div className="flex flex-wrap items-center gap-3">
            {permission === "granted" ? (
              <span className="inline-flex min-h-12 items-center gap-2.5 rounded-full border-2 border-verde/50 px-5 py-2.5 text-base font-bold text-verde-claro">
                <CircleCheck className="size-5" aria-hidden />
                Notificações ativas
              </span>
            ) : permission === "denied" ? (
              <span className="inline-flex min-h-12 items-center gap-2.5 rounded-full border-2 border-red-400/50 px-5 py-2.5 text-base font-bold text-perigo">
                <BellOff className="size-5" aria-hidden />
                Bloqueadas pelo navegador
              </span>
            ) : (
              <Btn variant="contorno" onClick={askPermission} className="min-h-12">
                <BellRing className="size-5" aria-hidden />
                Ativar notificações
              </Btn>
            )}

            <button
              type="button"
              role="switch"
              aria-checked={wakeLockOn}
              onClick={() => setWakeLockOn((v) => !v)}
              className="inline-flex min-h-12 items-center gap-3 rounded-full border-2 border-linha bg-noite py-1.5 pl-5 pr-1.5 text-base font-bold text-tinta transition-colors hover:border-verde"
            >
              <MonitorSmartphone className="size-5 text-verde" aria-hidden />
              Manter tela ligada
              <span
                aria-hidden
                className={`relative h-9 w-16 shrink-0 rounded-full transition-colors ${
                  wakeLockOn ? "bg-verde" : "bg-mata-3"
                }`}
              >
                <span
                  className={`absolute top-1 size-7 rounded-full bg-tinta transition-[left] duration-200 ${
                    wakeLockOn ? "left-8" : "left-1"
                  }`}
                />
              </span>
            </button>

            <Btn
              onClick={sendTest}
              disabled={testing}
              className="min-h-12 px-6 sm:ml-auto"
            >
              {testing ? (
                <Loader2 className="size-5 motion-safe:animate-spin" aria-hidden />
              ) : (
                <Send className="size-5" aria-hidden />
              )}
              Testar agora
            </Btn>
          </div>
        </div>
      </section>

      {/* Último aviso: o cartaz da página */}
      <section
        aria-labelledby="titulo-ultimo-aviso"
        className={`fim-sobe fim-sobe-1 rounded-[28px] border p-6 sm:p-8 ${
          ringing
            ? "fim-alarme border-red-400"
            : "border-linha bg-mata"
        }`}
      >
        <h2
          id="titulo-ultimo-aviso"
          className="flex items-center gap-2.5 text-base font-bold text-nevoa"
        >
          <BellRing className="size-5 text-verde" aria-hidden />
          Último aviso
        </h2>
        <div aria-live="polite">
          {current ? (
            <div className="mt-4">
              <h3 className="break-words text-balance text-4xl font-extrabold leading-[1.02] tracking-[-0.02em] text-tinta sm:text-5xl">
                {current.title}
              </h3>
              {current.message && (
                <p className="mt-3 max-w-2xl break-words text-lg leading-relaxed text-tinta/90">
                  {current.message}
                </p>
              )}
              <p className="mt-4 text-base font-semibold tabular-nums text-nevoa">
                <time dateTime={new Date(current.at).toISOString()}>
                  {relativeTime(current.at)}
                </time>
              </p>
              {ringing && (
                <Btn
                  variant="perigo"
                  onClick={stopRinging}
                  className="mt-6 min-h-16 w-full text-xl font-extrabold uppercase tracking-wide"
                >
                  <AlarmClock className="size-6" aria-hidden />
                  Parar alarme
                </Btn>
              )}
            </div>
          ) : (
            <div className="mt-4 flex items-start gap-5 py-2">
              <Exclamacao className="shrink-0 text-6xl opacity-40" />
              <p className="max-w-xl text-lg leading-relaxed text-nevoa">
                Nenhum aviso ainda. Deixe esta aba aberta: quando seu agente terminar
                a tarefa, o aviso aparece aqui, bem grande, pra você ver de longe.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Próximo passo: bloco verde invertido, impossível de ignorar */}
      <section
        aria-labelledby="titulo-proximo-passo"
        className="fim-sobe fim-sobe-2 rounded-[28px] bg-verde p-6 text-verde-fundo sm:p-8"
      >
        <h2
          id="titulo-proximo-passo"
          className="text-balance text-3xl font-extrabold leading-[1.05] tracking-[-0.02em] sm:text-4xl"
        >
          Próximo passo: configure seu agente de IA!
        </h2>
        <p className="mt-3 max-w-2xl text-base font-medium leading-relaxed sm:text-lg">
          Abra a página de instruções, copie o bloco de texto e cole nas instruções do
          seu agente (ou passe o link para ele). Quando a tarefa terminar, o aviso
          chega aqui automaticamente.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <CopyButton
            text={instructions}
            label="Copiar instruções completas"
            variant="escuro"
            className="min-h-14 px-6 text-lg"
          />
          <Btn
            variant="escuro"
            className="min-h-14 px-6 text-lg"
            onClick={() => (window.location.hash = `#/agente/${code}`)}
          >
            Abrir página de instruções
          </Btn>
          <CopyButton
            text={`${window.location.origin}/#/agente/${code}`}
            label="Copiar link"
            variant="escuro"
            className="min-h-14 px-6 text-lg"
          />
        </div>
      </section>

      {/* Histórico: linha do tempo com o ponto verde */}
      <section
        aria-labelledby="titulo-historico"
        className="rounded-[28px] border border-linha bg-mata p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2
            id="titulo-historico"
            className="text-2xl font-extrabold tracking-[-0.01em] text-tinta"
          >
            Histórico{" "}
            <span className="text-verde-claro">({items.length})</span>
          </h2>
          {items.length > 0 && (
            <Btn
              variant="fantasma"
              onClick={() => dialogRef.current?.showModal()}
              className="text-nevoa hover:text-perigo"
            >
              <Trash2 className="size-5" aria-hidden />
              Limpar
            </Btn>
          )}
        </div>

        {items.length === 0 ? (
          <p className="mt-4 text-base leading-relaxed text-nevoa">
            O histórico desta sessão aparece aqui, com os avisos mais recentes no
            topo.
          </p>
        ) : (
          <ul className="scroll-thin mt-5 max-h-[26rem] space-y-0 overflow-y-auto pr-2">
            {items.map((it) => (
              <li key={it.key} className="relative flex gap-4 pb-5 last:pb-1">
                <span aria-hidden className="flex flex-col items-center">
                  <span className="mt-1.5 size-3 shrink-0 rounded-full bg-verde" />
                  <span className="mt-1 w-0.5 flex-1 rounded bg-mata-3" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <p className="break-words text-lg font-bold text-tinta">
                      {it.title}
                    </p>
                    <time
                      dateTime={new Date(it.at).toISOString()}
                      className="shrink-0 pt-1 text-sm font-semibold tabular-nums text-musgo"
                    >
                      {relativeTime(it.at)}
                    </time>
                  </div>
                  {it.message && (
                    <p className="mt-0.5 break-words text-base leading-relaxed text-nevoa">
                      {it.message}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="text-center text-base text-nevoa">
        Dica: gere um código novo em{" "}
        <button
          className="inline-flex min-h-11 items-center font-bold text-verde-claro underline decoration-verde/50 underline-offset-4 hover:decoration-verde-claro"
          onClick={() => {
            try {
              navigator.clipboard.writeText(generateCode())
            } catch {}
            window.location.hash = "#/"
          }}
        >
          Início
        </button>{" "}
        se quiser recomeçar com um canal novo.
      </p>

      {/* Confirmação de limpar histórico (diálogo nativo, foco preso) */}
      <dialog
        ref={dialogRef}
        aria-labelledby="titulo-limpar"
        aria-describedby="descricao-limpar"
        className="m-auto w-[min(92vw,28rem)] rounded-[28px] border border-linha bg-mata p-0 text-tinta backdrop:bg-black/70"
      >
        <div className="p-7">
          <h2 id="titulo-limpar" className="text-2xl font-extrabold tracking-[-0.01em]">
            Limpar o histórico?
          </h2>
          <p id="descricao-limpar" className="mt-3 text-base leading-relaxed text-nevoa">
            Os avisos mostrados nesta aba serão apagados. Novos avisos continuam
            chegando normalmente.
          </p>
          <div className="mt-7 flex flex-wrap justify-end gap-3">
            <Btn variant="contorno" onClick={() => dialogRef.current?.close()}>
              Cancelar
            </Btn>
            <Btn
              variant="perigo"
              onClick={() => {
                dialogRef.current?.close()
                void clearHistory()
              }}
            >
              Limpar
            </Btn>
          </div>
        </div>
      </dialog>
    </div>
  )
}
