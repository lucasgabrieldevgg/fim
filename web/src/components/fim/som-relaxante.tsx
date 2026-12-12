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
  sampleClickVol: 0.4,
  sampleHoverVol: 0.32,
  // Real UI samples (Kenney Interface Sounds, CC0 — kenney.nl/assets/interface-sounds):
  // click = click_002, hover = drop_002, base64-embedded (OGG + MP3 for Safari/iOS).
  samples: {
    clickOgg: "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",
    clickMp3: "SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYyLjEyLjEwMgAAAAAAAAAAAAAA//tQwAAAAAAAAAAAAAAAAAAAAAAASW5mbwAAAA8AAAACAAACcQCqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//////////////////////////////////////////////////////////////////8AAAAATGF2YzYyLjI4AAAAAAAAAAAAAAAAJATAAAAAAAAAAnE15WsCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/7UMQAAAoUW1k0l4ABfZmqwzFAAAFgAAKrwTFYrRznvzd8FECDEaGMlU+c5pqOEcgm4m4m4m4m4m4uZCy5lwNA0EMQxWKx5EB8HwfD9QIO+X85y/hjl/d0+7lwfyYIOwGf4Y6fcDVFukrHBazRI3Akq5Xhy0WcBE3liWWIWWgHAC6arYDNtAMERC7TI2WkZHQFwgWShaKDdVST0OKSEpCFiGi5f/Fyk0RYgRiRX/8ipkXi8Yl0u//6SRkJQkDX/EoSBoqdWCAoDGAuM2z6tdj/+1LEBYPIaFMYHYMAAAAANIAAAAStzmXccceY+aAQlFqc0FBgEAgpLf+cDAIKSg048VBU7g0DU8sFTpWWBrgqd1A1xK7h3lXcj1u7OtVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVQ==",
    hoverOgg: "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",
    hoverMp3: "SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYyLjEyLjEwMgAAAAAAAAAAAAAA//tQwAAAAAAAAAAAAAAAAAAAAAAASW5mbwAAAA8AAAAJAAAIKAAzMzMzMzMzMzMzM0xMTExMTExMTExMZmZmZmZmZmZmZmZ/f39/f39/f39/f5mZmZmZmZmZmZmZs7Ozs7Ozs7Ozs7PMzMzMzMzMzMzMzObm5ubm5ubm5ubm//////////////8AAAAATGF2YzYyLjI4AAAAAAAAAAAAAAAAJAXVAAAAAAAACCjhH22VAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/7UMQAAAp4VT5VtIABdhVudzKgAgBVg0lFM9MzJxsw8HLXq7HAIyJMN8ij19E8m1OXdTVTcx0JQ3XexN+8UAIAAAAAAQJGJzRisVo0c99QQIIBiXB8H8oGP39Hv6Pf0e/o8H9YEOaAfbaAkbEgFAoFAwFAwAAOmg2VJW0izOCGo7YkniIx+2MnGAYoBMi+a/rIgQbd4BUQQX34BYQINoNv+KwihFEI9/8VSIfD403/8RJEPh8Qj0e/xEFQVER7/WCoiCoKiJUwgoBZMBcAGzD/+1LEBIPK7DcUHfwAAWyG4kHf6MgEwDwwFMA2AgD2YIwDwmFCBP5iUgTmYgAFvmBBiuRvPqrkYK+KUGJohVRg14H4OAO5gQQCOYCgAlmAOgKhwaKkURGhUbPY241oFQ1///1CZGKLEQBEQAhwPGFADmHKlGhzTmDrAi5gmwnOZaovkmY9Bsh8bxtFpsZy9gMGHAKRYYJn8Pglrt7//9YVSeGIB9Fc+44d38eZOWdL7VOidQvj5+GNGjJK1OTxZQAAAAK/jKj5Bwm441VKYwuPTP/7UsQJAwlodx2OeKiByI/hwd8VGchNMMh4yqTjDoLnNiBPMxkQZQEA8DgEVJNRh8Bxi/T+p9P/6NjRg0PmCZr9Dnpu/qd3Wt/+j/+7xUnglvLl58zAABRUNAwkjDoJTCIbTAFF+MvlZ453xSzCrCbGAOBEAmh8tN13tkV7/8qB0HtROeTe0tTOYVOva7+83fiuQPm+TnpNqPdlOAO2I1evfdR1FK7uivcnI3NpGW2BJhG/93/KnN/jv60vsiu0fkoEAAAOfyKJGpbnO5txcB14//tSxAgACHRPG44YrgHXNKGB1A4oSz0GAAMMZrpZHBSOX0YG+kNhaG462Pf6UgzoZKLuNLGwMGyfo9aE/7kWven6u1//0f/qaD7gv87x2oDfiHlUhCAZgUFxmG1x7qbgMB8hABo76SyfsdW6ePqaHzcJJIKRIOx/3+q7TvUxMo1EhwBu/6MudpnelghlOkwAUx0bIs55fPWyCqepOl65Zz2nHyFGsjvuWmvd/aVdabw5l0v+Jplg9eXwU7uH8FUEVRD5kl52KaVQGm4DQ+aYlZj/+1LECQPLNI0QC3ClAXwZYcHdlDC0Aq+luDG2fqRkdH6FlAU2qaW7PVrLOnEgETcfzRxSyBsDC6T8higSeXKJCc0K9dhkyHjJEmEUoJ6Cq0jaKhAQPqsC5tNcmKi8GWu7y7jrmMqlKwRUOzmgRM+k2djvocmzKlbKtHERUHFb8z3352RTI1DCQ4PnfLe7O1kKz3sTjAIkMBUSDEzxqoXYEq7GoHlFvsCqniQRMYDxNA66GmncuQnajcceUlBvzLII7zWtOiqlvVeGAD4I3I7DHP/7UsQKgArwXxbK4KiJcy9h4WyVSe7/RFM36ORHMBQ/QsVYe8EF69/oK4L6WtO3Ikp5anfJtWt9/+7n2QTsjL9P/UO3oIUEA1r+6zf/f/J7vNvA99/f/6AgAYgAGsAmzXakrRzsKVGHBPSgYpdj5EdBIn9eceEgDFxMxJ396CRiP978ziiNfb1lRrbutFUZY7nVf3sqW81Sss7KprHOXrRy1LSnqi7Ox316YiSUp3B/3xzN+moAYAAp8wghqzVWopLOHRagy2Qcbocqqbr1ASDt//tSxA4Cy11lCqscT5lbs+DhZJaC/85XUjKE2Tr9DRFERl/K11CkKIdv/MGHZG/7IZQTn106TG1d+6tCyhWPqlGry7mI3XVDCkeCasw/4UR/mf2MAQHQgCY7yROHkl2vasxEZCrJtFXs6WvlwoJ4bstvRRoCB+236YsMGmbb+hgMxXT7s9sPFY+yuaipMLGKkydHpmMcsrk/2ofbr7FyOpGXp0TuqF/VOb46AABITTayCPMGoNYwlAPjAkAcCgAoKATUHfaTVL18mUDoVJkdDAn/+1LEEwAI7BkBFeGAAhUXJXc28AABSQU8qIiXyISCv4FIt/vDS6j2pf7xEx/6/et7CX6Os7OoAsOBsOCYShIAgAAAABrImoDAMtrW7G3UCAAEAutNzdcWBRCBf5znWW0wv5zLfBzE+EO/7I5pxUBngPoawEj/+hjJpCIKHEhLyT0cP//vqHt/dsYYjFpi///98a9PPCjSwrveUjXnyoBCQSPefslFA2HQkJRL/TfuEICUOCp46d/o//jQlUxBTUUzLjEwMFVVVVVVVVVVVVVVVf/7UsQKg8AAAaQcAAAgAAA0gAAABFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV",
  }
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
      loadSamples()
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
    const hoverNote = () => playSample("hover", TIMBRE.sampleHoverVol)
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
      playSample("click", TIMBRE.sampleClickVol)
    }
    ;(window as unknown as { __somSucesso?: () => void }).__somSucesso =
      success

    const sampleBufs: Record<string, AudioBuffer> = {}
    const sampleLoading: Record<string, Promise<AudioBuffer | null>> = {}
    const loadSample = (name: "click" | "hover") => {
      const c = ctx // not ensure(): ensure() preloads samples
      if (!c) return Promise.resolve(null)
      if (sampleBufs[name]) return Promise.resolve(sampleBufs[name])
      if (sampleLoading[name]) return sampleLoading[name]
      sampleLoading[name] = new Promise((resolve) => {
        try {
          const a = document.createElement("audio")
          const ogg = a.canPlayType?.('audio/ogg; codecs="vorbis"')
          const bin = atob(TIMBRE.samples[(name + (ogg ? "Ogg" : "Mp3")) as keyof typeof TIMBRE.samples])
          const bytes = new Uint8Array(bin.length)
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
          c.decodeAudioData(
            bytes.buffer.slice(0) as ArrayBuffer,
            (buf) => { sampleBufs[name] = buf; resolve(buf) },
            () => resolve(null), // silent fallback, no error
          )
        } catch { resolve(null) }
      })
      return sampleLoading[name]
    }
    const loadSamples = () => { void loadSample("click"); void loadSample("hover") }
    const playSample = (name: "click" | "hover", vol: number) => {
      const c = ensure()
      if (!c || !master) return
      void loadSample(name).then((buf) => {
        if (!buf || !master) return
        const src = c.createBufferSource()
        const g = c.createGain()
        src.buffer = buf
        g.gain.value = vol
        src.connect(g)
        g.connect(master)
        src.start()
      })
    }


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
