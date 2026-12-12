"use client"

import { useEffect, useState } from "react"

// Camada universal de sons relaxantes (mesma em todos os sites de vitrine):
// WebAudio sintetizado, sem arquivos — tons senoidais/triangulares suaves
// numa escala pentatônica de Dó maior, volume baixo, envelope macio.
// Não substitui o ding/alarme do Fim! (lib/audio.ts): só cobre hover
// (ponteiro fino), clique/toque e confirmações de sucesso (toast).
const KEY = "som-relaxante"
const SCALE = [523.25, 587.33, 659.25, 783.99, 880.0] // C5 D5 E5 G5 A5

export function SomRelaxante() {
  const [on, setOn] = useState(true)

  useEffect(() => {
    try {
      setOn(localStorage.getItem(KEY) !== "off")
    } catch {}
  }, [])

  useEffect(() => {
    if (!on) return
    let ctx: AudioContext | null = null
    let master: GainNode | null = null
    let step = 0
    let lastHover = 0

    const ensure = (): AudioContext | null => {
      if (!ctx) {
        const AC =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext
        if (!AC) return null
        ctx = new AC()
        master = ctx.createGain()
        master.gain.value = 0.9
        const comp = ctx.createDynamicsCompressor()
        comp.threshold.value = -24
        comp.ratio.value = 6
        master.connect(comp)
        comp.connect(ctx.destination)
      }
      if (ctx.state === "suspended") void ctx.resume()
      return ctx
    }

    const tone = (
      freq: number,
      delay: number,
      dur: number,
      gainValue: number,
      type: OscillatorType = "sine",
    ) => {
      const c = ensure()
      if (!c || !master) return
      const t = c.currentTime + delay
      const osc = c.createOscillator()
      const shimmer = c.createOscillator()
      const gain = c.createGain()
      const gain2 = c.createGain()
      osc.type = type
      osc.frequency.value = freq
      shimmer.type = "sine"
      shimmer.frequency.value = freq * 2
      gain.gain.setValueAtTime(0, t)
      gain.gain.linearRampToValueAtTime(gainValue, t + 0.012)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur)
      gain2.gain.setValueAtTime(0, t)
      gain2.gain.linearRampToValueAtTime(gainValue * 0.18, t + 0.012)
      gain2.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.7)
      osc.connect(gain)
      gain.connect(master)
      shimmer.connect(gain2)
      gain2.connect(master)
      osc.start(t)
      osc.stop(t + dur + 0.05)
      shimmer.start(t)
      shimmer.stop(t + dur + 0.05)
    }

    const success = () =>
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
        tone(f, i * 0.09, 0.55, 0.05, "triangle"),
      )
    ;(window as unknown as { __somSucesso?: () => void }).__somSucesso =
      success

    const onPointerDown = (ev: PointerEvent) => {
      const target = ev.target as HTMLElement
      if (target.closest("#som-toggle")) return
      if (target.closest('button,a,[role="button"],summary')) {
        tone(SCALE[step++ % SCALE.length], 0, 0.38, 0.045, "triangle")
      }
    }
    const onPointerOver = (ev: PointerEvent) => {
      const now = performance.now()
      if (now - lastHover < 110) return
      const target = ev.target as HTMLElement
      if (target.closest('button,a,[role="button"],summary')) {
        lastHover = now
        tone(SCALE[(step + 2) % SCALE.length] * 2, 0, 0.22, 0.012)
      }
    }

    document.addEventListener("pointerdown", onPointerDown, {
      passive: true,
    })
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)")
    if (fine.matches) {
      document.addEventListener("pointerover", onPointerOver, {
        passive: true,
      })
    }
    const seen = new WeakSet<Element>()
    const observer = new MutationObserver((muts) => {
      for (const m of muts) {
        const el = m.target as HTMLElement
        if (el.getAttribute?.("data-type") === "success" && !seen.has(el)) {
          seen.add(el)
          setTimeout(() => seen.delete(el), 1500)
          success()
        }
      }
    })
    observer.observe(document.body, {
      subtree: true,
      attributes: true,
      attributeFilter: ["data-type"],
    })
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("pointerover", onPointerOver)
      observer.disconnect()
    }
  }, [on])

  const toggle = () => {
    const next = !on
    setOn(next)
    try {
      localStorage.setItem(KEY, next ? "on" : "off")
    } catch {}
    if (next) {
      setTimeout(
        () =>
          (
            window as unknown as { __somSucesso?: () => void }
          ).__somSucesso?.(),
        30,
      )
    }
  }

  return (
    <button
      id="som-toggle"
      type="button"
      aria-pressed={on}
      aria-label={on ? "Desativar sons relaxantes" : "Ativar sons relaxantes"}
      title="Sons relaxantes"
      onClick={toggle}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor" stroke="none" />
        <path className="som-waves" d="M15.5 8.5a5 5 0 0 1 0 7" />
        <path className="som-waves" d="M18.2 6a8.6 8.6 0 0 1 0 12" />
        <path className="som-off" d="m16 9.5 5 5m0-5-5 5" />
      </svg>
    </button>
  )
}
