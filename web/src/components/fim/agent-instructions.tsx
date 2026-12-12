"use client"

import { useMemo, type ReactNode } from "react"
import { ArrowLeft, TriangleAlert } from "lucide-react"
import { MAX_MESSAGE, MAX_TITLE, buildAgentInstructions } from "@/lib/fim-shared"
import { CopyButton } from "./copy-button"
import { Btn } from "./primitives"

function CodeBlock({ children }: { children: string }) {
  return (
    <pre className="scroll-thin overflow-x-auto rounded-3xl border border-linha bg-noite p-5 font-mono text-sm leading-relaxed text-tinta">
      {children}
    </pre>
  )
}

function Secao({
  numero,
  titulo,
  children,
}: {
  numero: number
  titulo: string
  children: ReactNode
}) {
  return (
    <section className="grid gap-3 border-t border-linha py-9 first:border-t-0 sm:grid-cols-[auto_1fr] sm:gap-8">
      <span aria-hidden className="numero-vazado text-6xl font-extrabold leading-none sm:text-7xl">
        {numero}
      </span>
      <div className="min-w-0 max-w-2xl">
        <h2 className="text-2xl font-extrabold tracking-[-0.01em] text-tinta sm:text-3xl">
          {titulo}
          <span aria-hidden className="text-verde">!</span>
        </h2>
        <div className="mt-4 space-y-4 text-base leading-relaxed text-nevoa sm:text-lg">
          {children}
        </div>
      </div>
    </section>
  )
}

function Codigo({ children }: { children: ReactNode }) {
  return (
    <code className="break-all rounded-lg bg-mata-2 px-1.5 py-0.5 font-mono text-[0.92em] font-bold text-verde-claro">
      {children}
    </code>
  )
}

export function AgentInstructions({
  code,
  navigate,
}: {
  code: string
  navigate: (to: string) => void
}) {
  const origin =
    typeof window === "undefined" ? "https://seu-site" : window.location.origin
  const full = useMemo(() => buildAgentInstructions(origin, code), [origin, code])

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      <Btn
        variant="fantasma"
        className="-ml-3"
        onClick={() => navigate(`#/painel/${code}`)}
      >
        <ArrowLeft className="size-5" aria-hidden /> Voltar ao painel
      </Btn>

      <div className="fim-sobe mt-6">
        <h1 className="text-balance text-4xl font-extrabold leading-[1.02] tracking-[-0.025em] text-tinta sm:text-5xl">
          Instruções para o agente de IA<span aria-hidden className="text-verde">!</span>
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-nevoa">
          Copie o bloco abaixo e cole nas instruções do seu agente (ou envie o link
          desta página para ele). Código deste canal: <Codigo>{code}</Codigo>
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <CopyButton
            text={full}
            label="Copiar instruções completas"
            variant="verde"
            className="min-h-14 px-7 text-lg"
          />
          <CopyButton
            text={`${origin}/#/agente/${code}`}
            label="Copiar link desta página"
            className="min-h-14 px-7 text-lg"
          />
        </div>
      </div>

      <div className="mt-12">
        <Secao numero={1} titulo="Papel do agente">
          <p>
            O agente trabalha em uma tarefa qualquer e, ao{" "}
            <strong className="text-tinta">terminar</strong>, avisa o usuário pelo
            canal <Codigo>{code}</Codigo> antes de encerrar. O aviso é uma única
            requisição REST.
          </p>
          <ul className="list-disc space-y-2 pl-6 marker:text-verde">
            <li>
              Enviar como a <strong className="text-tinta">última ação</strong>,
              imediatamente antes de encerrar o trabalho.
            </li>
            <li>
              Enviar <strong className="text-tinta">apenas uma vez</strong> por
              tarefa.
            </li>
            <li>
              Se a tarefa <strong className="text-tinta">falhar</strong> ou for
              interrompida, enviar mesmo assim com um título apropriado (ex.:
              &quot;Tarefa falhou&quot;).
            </li>
          </ul>
        </Secao>

        <Secao numero={2} titulo="A requisição">
          <p>POST para o endpoint do app, com corpo JSON. Resposta 200 = aviso aceito.</p>
          <CodeBlock>{`POST ${origin}/api/notify\nContent-Type: application/json\n\n{"code":"${code}","title":"<resumo curto>","message":"<o que foi feito>"}`}</CodeBlock>
          <CodeBlock>{`# Exemplo com curl:\ncurl -s -X POST ${origin}/api/notify \\\n  -H "Content-Type: application/json" \\\n  -d '{"code":"${code}","title":"Relatório pronto","message":"Gerei o relatório mensal em PDF e salvei em /downloads."}'`}</CodeBlock>
        </Secao>

        <Secao numero={3} titulo="Regras do conteúdo">
          <ul className="list-disc space-y-2 pl-6 marker:text-verde">
            <li>
              <Codigo>code</Codigo>: use exatamente <Codigo>{code}</Codigo>
            </li>
            <li>
              <Codigo>title</Codigo>: até {MAX_TITLE} caracteres, resumo do resultado
              (ex.: &quot;Planilha pronta&quot;, &quot;Deploy concluído&quot;)
            </li>
            <li>
              <Codigo>message</Codigo>: até {MAX_MESSAGE} caracteres descrevendo o
              que foi feito e onde está o resultado
            </li>
            <li>O aviso é só um aviso: a IA não deve esperar resposta por esse canal</li>
            <li>Em caso de erro de rede, tentar mais 1 vez antes de desistir</li>
          </ul>
        </Secao>

        <Secao numero={4} titulo="Alternativa direta (independe do site)">
          <p>
            Se preferir, o agente pode publicar direto no ntfy.sh (o serviço de push
            que o app usa por baixo dos panos). O efeito no painel é o mesmo.
          </p>
          <CodeBlock>{`curl -s -H "Title: <resumo curto>" -d "<o que foi feito>" https://ntfy.sh/${code}`}</CodeBlock>
          <p>
            Dá para usar qualquer cliente REST: basta um POST para{" "}
            <Codigo>https://ntfy.sh/{code}</Codigo> com o texto no corpo e o título no
            header <Codigo>Title</Codigo>.
          </p>
        </Secao>
      </div>

      <div className="mt-4 flex items-start gap-4 rounded-[28px] border border-alerta/40 bg-[#2a1e05] p-6 sm:p-7">
        <TriangleAlert className="mt-1 size-7 shrink-0 text-alerta" aria-hidden />
        <p className="text-base leading-relaxed text-[#fde68a] sm:text-lg">
          O código é a chave do canal: qualquer pessoa que o tiver consegue enviar
          avisos para você. Não publique o código em lugares públicos e prefira os
          códigos longos gerados automaticamente pelo app.
        </p>
      </div>
    </div>
  )
}
