"use client"

import { useEffect, useState } from "react"

// Camada universal de sons relaxantes — cobertura total por delegação:
// um único conjunto de listeners no documento cobre todo elemento
// interativo (botões, links, inputs, selects, labels, abas, toggles,
// roles ARIA, [tabindex], cards com cursor:pointer), inclusive os
// criados depois pelo app, com um som por interação. Texto comum e
// áreas não interativas ficam em silêncio. Hover só com ponteiro fino
// (throttle); clique/toque/teclado/change/slider soam.
// Não substitui o ding/alarme do Fim! (lib/audio.ts).
const KEY = "som-relaxante"

// ================================================================
// TIMBRE — ponto único de troca do som (single place to retune).
// Frequências, ondas, envelope e volumes vivem SÓ aqui: para o
// timbre final aprovado pelo dono, edite apenas este objeto.
// ================================================================
const TIMBRE = {
  scale: [523.25, 587.33, 659.25, 783.99, 880.0], // C5 D5 E5 G5 A5 pentatonic
  successNotes: [523.25, 659.25, 783.99, 1046.5], // C5 E5 G5 C6 arpeggio
  hoverWave: "sine" as OscillatorType,
  clickWave: "triangle" as OscillatorType,
  successWave: "triangle" as OscillatorType,
  shimmerWave: "sine" as OscillatorType,
  shimmerGain: 0.18,
  shimmerOctave: 2,
  hoverOctave: 2,
  attack: 0.012, // soft envelope attack (s)
  hoverVol: 0.012,
  hoverDur: 0.22,
  clickVol: 0.045,
  clickDur: 0.38,
  successVol: 0.05,
  successDur: 0.55,
  successStep: 0.09,
  lowpass: 2400,
  masterVol: 0.9,
  hoverThrottleMs: 110,
  dedupeMs: 700,
}

const SEL =
  'a[href],button,input,select,textarea,label,summary,' +
  '[role="button"],[role="tab"],[role="menuitem"],[role="menuitemcheckbox"],' +
  '[role="menuitemradio"],[role="option"],[role="switch"],[role="checkbox"],' +
  '[role="radio"],[role="link"],[role="treeitem"],[role="slider"],' +
  '[contenteditable="true"],[contenteditable=""],[tabindex]:not([tabindex="-1"]),' +
  "[onclick],[data-sound]"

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
    let lastHoverEl: Element | null = null
    let lastActEl: Element | null = null
    let lastActAt = 0
    let keyboardNav = false

    const ensure = (): AudioContext | null => {
      if (!ctx) {
        const AC =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext
        if (!AC) return null
        ctx = new AC()
        const comp = ctx.createDynamicsCompressor()
        comp.threshold.value = -24
        comp.ratio.value = 6
        comp.connect(ctx.destination)
        master = ctx.createGain()
        master.gain.value = TIMBRE.masterVol
        const lp = ctx.createBiquadFilter()
        lp.type = "lowpass"
        lp.frequency.value = TIMBRE.lowpass
        lp.Q.value = 0.4
        master.connect(lp)
        lp.connect(comp)
      }
      if (ctx.state === "suspended") void ctx.resume()
      return ctx
    }

    const tone = (
      freq: number,
      delay: number,
      dur: number,
      vol: number,
      wave: OscillatorType,
    ) => {
      const c = ensure()
      if (!c || !master) return
      const t = c.currentTime + delay
      const osc = c.createOscillator()
      const shimmer = c.createOscillator()
      const gain = c.createGain()
      const gain2 = c.createGain()
      osc.type = wave
      osc.frequency.value = freq
      shimmer.type = TIMBRE.shimmerWave
      shimmer.frequency.value = freq * TIMBRE.shimmerOctave
      gain.gain.setValueAtTime(0.0001, t)
      gain.gain.linearRampToValueAtTime(vol, t + TIMBRE.attack)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur)
      gain2.gain.setValueAtTime(0.0001, t)
      gain2.gain.linearRampToValueAtTime(
        vol * TIMBRE.shimmerGain,
        t + TIMBRE.attack,
      )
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
    const hoverNote = () => {
      tone(
        TIMBRE.scale[step % TIMBRE.scale.length] * TIMBRE.hoverOctave,
        0,
        TIMBRE.hoverDur,
        TIMBRE.hoverVol,
        TIMBRE.hoverWave,
      )
      step++
    }
    const success = () =>
      TIMBRE.successNotes.forEach((f, i) =>
        tone(
          f,
          i * TIMBRE.successStep,
          TIMBRE.successDur,
          TIMBRE.successVol,
          TIMBRE.successWave,
        ),
      )
    const clickNote = (rich: boolean) => {
      if (rich) return success()
      tone(
        TIMBRE.scale[step % TIMBRE.scale.length],
        0,
        TIMBRE.clickDur,
        TIMBRE.clickVol,
        TIMBRE.clickWave,
      )
      step++
    }
    ;(window as unknown as { __somSucesso?: () => void }).__somSucesso =
      success

    const usable = (el: Element | null): el is Element => {
      if (!el || el === document.body || el === document.documentElement)
        return false
      if ((el as HTMLButtonElement).disabled) return false
      if (el.getAttribute("aria-disabled") === "true") return false
      const dis = el.closest('[aria-disabled="true"]')
      if (dis && dis !== el) return false
      return true
    }
    const findInteractive = (node: EventTarget | null): Element | null => {
      if (!(node instanceof Element)) return null
      if (node.closest("#som-toggle")) return null
      let el: Element | null = node.closest(SEL)
      if (el) {
        if (
          el.tagName === "LABEL" &&
          !(el as HTMLLabelElement).htmlFor &&
          !el.querySelector("input,select,textarea,button")
        )
          el = null
        else return usable(el) ? el : null
      }
      // clickable card/row: highest contiguous cursor:pointer ancestor
      let cur: Element | null = node
      let found: Element | null = null
      let depth = 0
      while (
        cur &&
        cur !== document.body &&
        cur !== document.documentElement &&
        depth < 8
      ) {
        const cs = window.getComputedStyle(cur)
        if (
          cs.cursor === "pointer" &&
          cs.visibility !== "hidden" &&
          cs.display !== "none"
        )
          found = cur
        else if (found) break
        cur = cur.parentElement
        depth++
      }
      return usable(found) ? found : null
    }
    const isRich = (el: Element) => {
      if ((el as HTMLInputElement).type === "submit") return true
      if (/primary|cta|principal|glow/.test(String(el.className || "")))
        return true
      const label = (
        el.getAttribute("aria-label") ||
        el.textContent ||
        ""
      ).toLowerCase()
      return /criar|entrar|começar|comecar|start|mandar|enviar|salvar|confirmar|see the|github/.test(
        label,
      )
    }
    const act = (el: Element) => {
      const now = performance.now()
      if (el === lastActEl && now - lastActAt < TIMBRE.dedupeMs) return
      lastActEl = el
      lastActAt = now
      clickNote(isRich(el))
    }
    const finePointer = () =>
      window.matchMedia("(hover: hover) and (pointer: fine)").matches

    const onPointerOver = (ev: PointerEvent) => {
      if (!ctx) return // audio unlocks on first real interaction
      if (ev.pointerType && ev.pointerType !== "mouse" && ev.pointerType !== "pen")
        return
      if (!finePointer()) return
      const el = findInteractive(ev.target)
      if (!el) {
        lastHoverEl = null
        return
      }
      if (el === lastHoverEl) return
      if (ev.relatedTarget instanceof Node && el.contains(ev.relatedTarget))
        return
      const now = performance.now()
      if (now - lastHover < TIMBRE.hoverThrottleMs) return
      lastHover = now
      lastHoverEl = el
      hoverNote()
    }
    const onPointerOut = (ev: PointerEvent) => {
      if (
        lastHoverEl &&
        !(ev.relatedTarget instanceof Node && lastHoverEl.contains(ev.relatedTarget))
      )
        lastHoverEl = null
    }
    const onPointerDown = (ev: PointerEvent) => {
      keyboardNav = false
      if (ev.button !== undefined && ev.button !== 0) return
      const el = findInteractive(ev.target)
      if (el) act(el)
      else ensure() // unlock audio; plain areas stay silent
    }
    const onClick = (ev: MouseEvent) => {
      const el = findInteractive(ev.target)
      if (el) act(el) // keyboard/programmatic; deduped vs pointerdown
    }
    const onChange = (ev: Event) => {
      const el = findInteractive(ev.target)
      if (el) act(el)
    }
    const onInput = (ev: Event) => {
      if ((ev.target as HTMLInputElement)?.type !== "range") return
      const now = performance.now()
      if (now - lastHover < TIMBRE.hoverThrottleMs) return
      lastHover = now
      hoverNote()
    }
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === "Tab") keyboardNav = true
      ensure()
    }
    const onFocusIn = (ev: FocusEvent) => {
      if (!keyboardNav || !ctx) return
      const el = findInteractive(ev.target)
      if (el && el !== lastHoverEl) {
        lastHoverEl = el
        hoverNote()
      }
    }

    document.addEventListener("pointerover", onPointerOver, { passive: true })
    document.addEventListener("pointerout", onPointerOut, { passive: true })
    document.addEventListener("pointerdown", onPointerDown, { passive: true })
    document.addEventListener("click", onClick, { passive: true })
    document.addEventListener("change", onChange, { passive: true })
    document.addEventListener("input", onInput, { passive: true })
    document.addEventListener("keydown", onKeyDown, { passive: true })
    document.addEventListener("focusin", onFocusIn, { passive: true })

    const seen = new WeakSet<Element>()
    const observer = new MutationObserver((muts) => {
      for (const m of muts) {
        const el = m.target as HTMLElement
        if (
          el.classList &&
          ((el.classList.contains("feedback") && el.classList.contains("ok")) ||
            (el.id === "toast" && el.classList.contains("on")) ||
            el.getAttribute?.("data-type") === "success") &&
          !seen.has(el)
        ) {
          seen.add(el)
          setTimeout(() => seen.delete(el), 1500)
          success()
        }
      }
    })
    observer.observe(document.body, {
      subtree: true,
      attributes: true,
      attributeFilter: ["class", "data-type"],
    })
    return () => {
      document.removeEventListener("pointerover", onPointerOver)
      document.removeEventListener("pointerout", onPointerOut)
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("click", onClick)
      document.removeEventListener("change", onChange)
      document.removeEventListener("input", onInput)
      document.removeEventListener("keydown", onKeyDown)
      document.removeEventListener("focusin", onFocusIn)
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
