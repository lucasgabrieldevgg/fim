"use client"

import type { ReactNode } from "react"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { Btn } from "./primitives"

function LinkExterno({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="font-bold text-verde-claro underline decoration-verde/50 underline-offset-4 hover:decoration-verde-claro"
    >
      {children}
    </a>
  )
}

function Codigo({ children }: { children: ReactNode }) {
  return (
    <code className="break-all rounded-lg bg-mata-2 px-1.5 py-0.5 font-mono text-[0.92em] font-bold text-verde-claro">
      {children}
    </code>
  )
}

function Secao({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="border-t border-linha py-10 first:border-t-0">
      <h2 className="text-balance text-3xl font-extrabold leading-[1.05] tracking-[-0.02em] text-tinta sm:text-4xl">
        {titulo}
        <span aria-hidden className="text-verde">!</span>
      </h2>
      <div className="mt-4 max-w-2xl space-y-4 text-base leading-relaxed text-nevoa sm:text-lg">
        {children}
      </div>
    </section>
  )
}

const FLUXO = [
  {
    titulo: "Você cria um canal",
    texto: (
      <>
        O código do canal (ex.: <Codigo>fim-x7k92mq8ab</Codigo>) identifica seus
        avisos. Ele funciona como chave secreta.
      </>
    ),
  },
  {
    titulo: "O agente recebe as instruções",
    texto: (
      <>
        Você cola o bloco de instruções nas regras do agente. Ele aprende que, quando
        terminar a tarefa, deve enviar um POST para <Codigo>/api/notify</Codigo> com o
        código, um título e uma mensagem curta.
      </>
    ),
  },
  {
    titulo: "O servidor registra e repassa",
    texto: (
      <>
        O aviso fica no histórico do app e é repassado para o ntfy.sh, um serviço
        gratuito e open-source de notificações push. É ele quem leva o aviso para a
        sua aba e para o seu celular.
      </>
    ),
  },
  {
    titulo: "Você é avisado",
    texto: (
      <>
        A aba do painel mostra o título escolhido pela IA, dispara notificação do
        sistema e toca o som configurado (ding ou alarme contínuo até você desligar).
        O título da aba pisca se você estiver em outra guia.
      </>
    ),
  },
]

export function HowItWorks({ navigate }: { navigate: (to: string) => void }) {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      <Btn variant="fantasma" className="-ml-3" onClick={() => navigate("#/")}>
        <ArrowLeft className="size-5" aria-hidden /> Voltar ao início
      </Btn>

      <div className="fim-sobe mt-6">
        <h1 className="text-balance text-4xl font-extrabold leading-[1.02] tracking-[-0.025em] text-tinta sm:text-5xl">
          Como funciona<span aria-hidden className="text-verde">!</span>
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-nevoa">
          O Fim! é uma ponte entre o seu agente de IA e você, usando apenas requisições
          REST. Nada de instalar servidor, nada de cadastro.
        </p>
      </div>

      <div className="mt-10">
        <Secao titulo="O fluxo completo">
          <ol className="space-y-7">
            {FLUXO.map((passo, i) => (
              <li key={passo.titulo} className="grid gap-2 sm:grid-cols-[auto_1fr] sm:gap-7">
                <span
                  aria-hidden
                  className="numero-vazado text-6xl font-extrabold leading-none"
                >
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-xl font-extrabold text-tinta sm:text-2xl">
                    {passo.titulo}
                  </h3>
                  <p className="mt-1.5">{passo.texto}</p>
                </div>
              </li>
            ))}
          </ol>
        </Secao>

        <Secao titulo="Receber no celular (app Fim!)">
          <p>
            O Fim! tem app Android próprio, enxuto e feito pra este fluxo: cola o
            código, escuta, avisa na hora — com o app fechado e a tela apagada. Cerca
            de 5 MB, sem Google services, sem configuração além do código.
          </p>
          <ol className="list-decimal space-y-3 pl-6 marker:font-extrabold marker:text-verde">
            <li>
              Baixe o APK:{" "}
              <LinkExterno href="https://github.com/lucasgabrieldevgg/fim/releases/latest">
                Fim! Android (GitHub Releases)
              </LinkExterno>
              . O código-fonte é público:{" "}
              <LinkExterno href="https://github.com/lucasgabrieldevgg/fim/tree/main/android">
                lucasgabrieldevgg/fim · android/
              </LinkExterno>
              .
            </li>
            <li>
              Instale.{" "}
              <span className="font-semibold text-alerta">
                O Google Play Protect pode avisar que o app é &quot;desconhecido&quot;
                ou &quot;nocivo&quot;
              </span>{" "}
              — é um <strong className="text-tinta">falso positivo</strong>, padrão
              para qualquer APK fora da Play Store. Toque em{" "}
              <strong className="text-tinta">Mais detalhes → Instalar mesmo assim</strong>.
              O app não coleta nada (só escuta o seu código no ntfy.sh) — e, se quiser,
              peça pro seu agente de IA{" "}
              <LinkExterno href="https://github.com/lucasgabrieldevgg/fim/tree/main/android#%EF%B8%8F-sobre-o-aviso-do-play-protect">
                auditar o código aberto
              </LinkExterno>{" "}
              antes de instalar.
            </li>
            <li>
              Abra o app: toque em{" "}
              <strong className="text-tinta">Criar um código agora</strong> (o próprio
              app gera, copia e guarda) ou cole um código que você já tem, e toque em{" "}
              <strong className="text-tinta">Começar a escutar</strong>. Cada aviso que
              a IA enviar chega como push no celular, com o título que ela escolheu.
            </li>
          </ol>
          <p>
            Prefere o app ntfy original? Funciona igual:{" "}
            <LinkExterno href="https://play.google.com/store/apps/details?id=io.heckel.ntfy">
              Google Play
            </LinkExterno>
            ,{" "}
            <LinkExterno href="https://f-droid.org/packages/io.heckel.ntfy/">
              F-Droid
            </LinkExterno>{" "}
            ou{" "}
            <LinkExterno href="https://github.com/binwiederhier/ntfy-android/releases">
              APK direto do GitHub
            </LinkExterno>{" "}
            — inscreva-se no mesmo código.
          </p>
        </Secao>

        <Secao titulo="Instalar o painel como app (PWA)">
          <p>
            O painel é um Progressive Web App: funciona como aplicativo sem instalar
            nada pela loja.
          </p>
          <p>
            <strong className="text-tinta">No Android/Chrome:</strong> abra o painel,
            toque no menu (três pontinhos) e escolha{" "}
            <strong className="text-tinta">&quot;Adicionar à tela inicial&quot;</strong>.
            <br />
            <strong className="text-tinta">No desktop:</strong> clique no ícone de
            instalação na barra de endereço. A aba vira uma janela própria, ideal para
            deixar de olho.
          </p>
        </Secao>

        <Secao titulo="Por que deixar a aba aberta?">
          <p>
            A aba aberta é o &quot;alto-falante&quot; dos avisos no computador: ela fica
            escutando o canal em tempo real (SSE) e, como plano B, consulta o servidor
            a cada 5 segundos. Com a aba em segundo plano, você ainda recebe a
            notificação do sistema e o alarme toca.
          </p>
          <p>
            Se você fechar a aba, o celular (via app ntfy) continua recebendo os pushes
            normalmente. Por isso recomendamos configurar os dois.
          </p>
        </Secao>

        <Secao titulo="Publicar na Vercel (ou GitHub)">
          <p>
            O app é um projeto Next.js padrão. Para ter a sua versão pública, basta
            subir o repositório no GitHub e importar na{" "}
            <LinkExterno href="https://vercel.com/new">Vercel</LinkExterno> (o plano
            gratuito dá conta). Configure a variável <Codigo>DATABASE_URL</Codigo>{" "}
            apontando para um arquivo (ou troque o Prisma por um banco hospedado como
            Turso/Neon para histórico durável).
          </p>
          <p>
            No GitHub Pages (apenas estático), a página de instruções e o painel
            funcionam, mas o endpoint <Codigo>/api/notify</Codigo> não existe. Nesse
            cenário, use a alternativa direta para o ntfy.sh que está nas instruções do
            agente, e o painel continua recebendo tudo em tempo real via SSE.
          </p>
        </Secao>

        <Secao titulo="E se eu quiser um APK com a minha marca?">
          <p>
            Este projeto já tem um: o{" "}
            <LinkExterno href="https://github.com/lucasgabrieldevgg/fim/tree/main/android-ntfy-fork">
              Fim! Android
            </LinkExterno>{" "}
            é um fork do app ntfy (Apache 2.0) com rebrand, build e APK próprios — o
            processo está documentado no repositório. Para uma versão com a sua marca, o
            mesmo caminho funciona: fork, troca de nome/ícones e{" "}
            <Codigo>./gradlew assembleFdroidRelease</Codigo>. Outra opção é empacotar o
            painel PWA com o{" "}
            <LinkExterno href="https://github.com/GoogleChromeLabs/bubblewrap">
              Bubblewrap
            </LinkExterno>{" "}
            (Trusted Web Activity) ou o PWABuilder — mais rápido, porém sem push com o
            app fechado.
          </p>
        </Secao>

        <Secao titulo="Privacidade e segurança">
          <p>
            Não há login nem coleta de dados pessoais: só o código do canal, o título e
            a mensagem do aviso. O código é a chave: quem o tiver pode enviar avisos
            para você, então trate-o como senha e prefira os gerados automaticamente.
          </p>
          <div className="pt-3">
            <Btn onClick={() => navigate("#/")} className="min-h-14 px-7 text-lg">
              Gere seu código
              <ArrowRight className="size-5" aria-hidden />
            </Btn>
          </div>
        </Secao>
      </div>
    </div>
  )
}
