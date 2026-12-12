"use client"

import type { ButtonHTMLAttributes, ReactNode } from "react"

/*
  Primitivas próprias do Fim! (nada de shadcn): botões-pílula táteis,
  o motivo "barra + ponto" da logo e títulos que terminam em exclamação verde.
  Todo alvo de toque tem no mínimo 44px.
*/

type BtnVariant = "verde" | "contorno" | "fantasma" | "perigo" | "escuro"

const btnBase =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-base font-bold transition-[transform,background-color,border-color,color] duration-150 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-60"

const btnVariants: Record<BtnVariant, string> = {
  verde: "bg-verde text-verde-fundo hover:bg-verde-claro",
  contorno:
    "border-2 border-linha bg-mata text-tinta hover:border-verde hover:text-verde-claro",
  fantasma: "text-nevoa hover:bg-mata-2 hover:text-tinta",
  perigo: "bg-red-600 text-white hover:bg-red-500",
  escuro: "bg-noite text-tinta hover:bg-mata-3",
}

export function Btn({
  variant = "verde",
  className = "",
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant }) {
  return (
    <button
      type={type}
      className={`${btnBase} ${btnVariants[variant]} ${className}`}
      {...props}
    />
  )
}

/** A exclamação da logo desenhada em CSS: barra branca + ponto verde. */
export function Exclamacao({
  className = "",
  pontoClassName = "",
}: {
  className?: string
  pontoClassName?: string
}) {
  return (
    <span aria-hidden className={`inline-flex flex-col items-center ${className}`}>
      <span className="block h-[0.62em] w-[0.2em] rounded-full bg-tinta" />
      <span
        className={`mt-[0.14em] block size-[0.24em] rounded-full bg-verde ${pontoClassName}`}
      />
    </span>
  )
}

/** Título de seção grande, terminando com o ponto verde da marca. */
export function TituloSecao({
  children,
  className = "",
  id,
}: {
  children: ReactNode
  className?: string
  id?: string
}) {
  return (
    <h2
      id={id}
      className={`text-balance text-3xl font-extrabold leading-[1.05] tracking-[-0.02em] text-tinta sm:text-4xl ${className}`}
    >
      {children}
      <span aria-hidden className="text-verde">
        !
      </span>
    </h2>
  )
}

/** Superfície principal: verde-escura, canto de 28px (par do Android). */
export function Superficie({
  children,
  className = "",
  as: Tag = "section",
  ...props
}: {
  children: ReactNode
  className?: string
  as?: "section" | "div" | "article"
} & React.HTMLAttributes<HTMLElement>) {
  return (
    <Tag
      className={`rounded-[28px] border border-linha bg-mata ${className}`}
      {...props}
    >
      {children}
    </Tag>
  )
}
