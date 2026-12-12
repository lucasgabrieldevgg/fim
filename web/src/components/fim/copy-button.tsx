"use client"

import { useState } from "react"
import { Check, Copy } from "lucide-react"
import { toast } from "sonner"
import { Btn } from "./primitives"

export function CopyButton({
  text,
  label,
  variant = "contorno",
  className,
  "aria-label": ariaLabel,
}: {
  text: string
  label?: string
  variant?: "verde" | "contorno" | "fantasma" | "escuro"
  className?: string
  "aria-label"?: string
}) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // fallback para contextos sem clipboard API (ex.: iframe sem permissão)
      const ta = document.createElement("textarea")
      ta.value = text
      ta.style.position = "fixed"
      ta.style.opacity = "0"
      document.body.appendChild(ta)
      ta.select()
      document.execCommand("copy")
      document.body.removeChild(ta)
    }
    setCopied(true)
    toast.success("Copiado para a área de transferência")
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Btn
      variant={copied ? "verde" : variant}
      onClick={copy}
      className={className}
      aria-label={ariaLabel ?? label ?? (copied ? "Copiado" : "Copiar")}
    >
      {copied ? (
        <Check className="size-5" aria-hidden />
      ) : (
        <Copy className="size-5" aria-hidden />
      )}
      {label ?? (copied ? "Copiado" : "Copiar")}
      <span aria-live="polite" className="sr-only">
        {copied ? "Copiado para a área de transferência" : ""}
      </span>
    </Btn>
  )
}
