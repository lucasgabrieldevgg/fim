[🇺🇸 English](README.md)

<div align="center">

<img src="web/public/logo.svg" alt="Logo do Fim!" width="96" height="96" />

# Fim!

**Seu agente de IA terminou. Você fica sabendo na hora.**

Painel web + app Android + API REST, num app só. Sem cadastro, sem login, sem rastreamento.

[![Site](https://img.shields.io/badge/site-fim--flax.vercel.app-16A34A?logo=vercel&logoColor=white)](https://fim-flax.vercel.app)
[![Release](https://img.shields.io/github/v/release/lucasgabrieldevgg/fim?label=release&color=16A34A&logo=android&logoColor=white)](https://github.com/lucasgabrieldevgg/fim/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/lucasgabrieldevgg/fim/fim.apk?label=downloads%20fim.apk&color=16A34A)](https://github.com/lucasgabrieldevgg/fim/releases/latest)
[![CI](https://img.shields.io/github/actions/workflow/status/lucasgabrieldevgg/fim/android.yml?branch=main&label=android&color=16A34A)](https://github.com/lucasgabrieldevgg/fim/actions/workflows/android.yml)
[![License](https://img.shields.io/badge/license-MIT-16A34A)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-16-16A34A?logo=nextdotjs&logoColor=white)](web)
[![Android](https://img.shields.io/badge/Android-8.0%2B%20%C2%B7%20~5%20MB-16A34A?logo=android&logoColor=white)](android)

[**Abrir o app**](https://fim-flax.vercel.app) · [**Baixar o APK**](https://github.com/lucasgabrieldevgg/fim/releases/latest) · [**Como funciona**](https://fim-flax.vercel.app/#/como-funciona)

</div>

---

## O problema

Você manda o agente de IA trabalhar — build, refactor, pesquisa, relatório — e fica
olhando a tela esperando. O **Fim!** resolve uma coisa só, e resolve bem: a **última ação**
do agente antes de encerrar é uma requisição REST, e você recebe o aviso na hora, no
navegador e no celular, com o título que a própria IA escolher.

```bash
curl -s -X POST https://fim-flax.vercel.app/api/notify \
  -H "Content-Type: application/json" \
  -d '{"code":"fim-k7mq92xb4p8n","title":"Build pronto ✅","message":"Testes 128/128. Deploy feito."}'
```

## O que é o app

| | O que faz | Onde |
|---|---|---|
| 🌐 **Painel web** | Landing, painel ao vivo (SSE + polling), alarme opcional, histórico, instruções prontas para colar no agente, PWA instalável — e a API REST. | [`web/`](web) · [fim-flax.vercel.app](https://fim-flax.vercel.app) |
| 📱 **App Android** | Cria o código dentro do app, escuta o canal em tempo real e avisa como notificação — **com o app fechado e a tela apagada**. ~5 MB, sem Google services. | [`android/`](android) · [APK](https://github.com/lucasgabrieldevgg/fim/releases/latest) |
| 🔁 **Fork do ntfy (1.x)** | A versão 1.x do app era um fork do ntfy-android (Apache 2.0). Mantido por créditos e para quem usa. | [`android-ntfy-fork/`](android-ntfy-fork) |

## Como funciona

```
Agente de IA ──POST /api/notify──► Fim! (Next.js na Vercel)
                                    │
                                    ├─► histórico (Prisma/SQLite, melhor esforço)
                                    ├─► SSE ao vivo para o painel aberto
                                    └─► relay ─► ntfy.sh (WebSocket)
                                                     │
                          ┌──────────────────────────┴──────────────────────────┐
                          ▼                                                     ▼
              Painel web (aba aberta)                              App Fim! no celular
              notificação do sistema + alarme                      push, com app fechado
```

O **código do canal** (ex.: `fim-k7mq92xb4p8n`) é o nome do tópico e a sua chave: quem
não o tem não recebe nada.

## Começar em 3 passos

1. **Gere um código** no [app web](https://fim-flax.vercel.app) (ou toque em *Criar um código agora* no app Android).
2. **Cole as instruções** da página `#/agente/<seu-código>` nas regras do seu agente (Claude, Cursor, qualquer agente com acesso a REST).
3. **Fique de olho:** deixe o painel aberto e/ou instale o APK. A IA termina, você é avisado.

## Instalar o app Android

1. Baixe o **`fim.apk`** na [última release](https://github.com/lucasgabrieldevgg/fim/releases/latest).
2. Instale (fora da Play Store, o Android pede para liberar "fontes desconhecidas").
3. Toque em **Criar um código agora** → **Começar a escutar**.

Os APKs são assinados no CI com o certificado do Fim! (a chave fica nos secrets do
repositório, nunca no git), então atualizar instala por cima sem perder nada.

- Da [`v1.25.2-fim.1`](https://github.com/lucasgabrieldevgg/fim/releases/tag/v1.25.2-fim.1)
  (fork do ntfy) até a [`v7.0.0`](https://github.com/lucasgabrieldevgg/fim/releases/tag/v7.0.0):
  mesmo certificado, um instalava sobre o outro.
- A `v7.0.0` saiu assinada com a chave de debug do CI (erro de build). Quem tem a 2.x (ou
  anterior) instala a [`v7.0.1`](https://github.com/lucasgabrieldevgg/fim/releases/tag/v7.0.1)
  por cima, normal; quem chegou a instalar a 7.0.0 precisa **desinstalar** uma vez, porque ela
  usava outra chave. Da 7.0.1 em diante, só atualizar por cima.

> ⚠️ **Play Protect:** qualquer APK fora da Play Store pode aparecer como "desconhecido" ou
> "nocivo". É falso positivo. O Fim! não coleta nada: só escuta o seu código no ntfy.sh.

## API

`POST /api/notify` — o que o agente chama.

| Campo | Obrigatório | Limite |
|---|---|---|
| `code` | sim | 4–64 caracteres (`a-z0-9-_`) |
| `title` | não (padrão: "Tarefa concluída") | 120 caracteres |
| `message` | não | 1000 caracteres |

Rate limit: 30 avisos por minuto por código. Resposta: `{ok, saved, relayed, warning}`.

Outros endpoints: `GET|DELETE /api/history?code=…&limit=…`, `POST|GET /api/codes`.

## Rodar localmente

**Painel web** (Next.js 16, Node 20+ ou Bun):

```bash
cd web
npm install            # ou bun install
npm run db:push        # cria o banco SQLite
npm run dev            # http://localhost:3000
```

Para deploy na Vercel, importe o repo e use **Root Directory = `web`**; a única variável é
`DATABASE_URL=file:/tmp/fim.db` (o disco é efêmero — o aviso ao vivo não depende do banco;
para histórico duradouro, troque o Prisma por Turso/Neon).

**App Android** (JDK 17+, Android SDK 36):

```bash
cd android
./gradlew assembleRelease   # APK em app/build/outputs/apk/release/
```

## Estrutura do repositório

```
fim/
├── web/                  # painel + API (Next.js 16, TypeScript, Tailwind, shadcn/ui, Prisma)
├── android/              # app Android nativo (Java, WebSocket no ntfy, FGS) — buildado no CI
├── android-ntfy-fork/    # fork do ntfy-android 1.25.2 usado na versão 1.x (Apache 2.0)
├── release-assets/       # APK de cada versão, versionado junto com o código
├── docs/
│   ├── COMO-FUNCIONA.md
│   └── RELEASES.md       # histórico de versões e de onde cada uma veio
└── .github/workflows/    # build do APK a cada push e publicação automática nas releases
```

## Segurança

- O código é a chave do canal: trate como senha e use os códigos gerados automaticamente.
- Sem login, sem conta, sem analytics: o banco guarda apenas código, título, mensagem e data.
- Entrada sanitizada, rate limit por código e relay do ntfy com timeout e degradação graciosa.

## Créditos

- **ntfy / ntfy-android** — [Philipp C. Heckel (binwiederhier)](https://github.com/binwiederhier),
  Apache 2.0. O push em tempo real roda sobre a infra pública do [ntfy.sh](https://ntfy.sh);
  considere [apadrinhar o projeto](https://github.com/sponsors/binwiederhier).
- O polimento de UI e código aplicou a skill [craftsmanship](https://github.com/lucasgabrieldevgg/theskill).
- Este projeto já existiu em três repositórios (`fim`, `fim-app`, `fim-android`); todos foram
  fundidos aqui. O histórico completo está em [docs/RELEASES.md](docs/RELEASES.md).
- O deploy da web foi feito pela Vercel CLI (`vercel deploy --prod` a partir da raiz do repo,
  com Root Directory = `web`); o app Android é buildado pelo GitHub Actions a cada push.

## Licença

[MIT](LICENSE) · `android-ntfy-fork/` sob Apache 2.0.

> `android-ntfy-fork/` é um fork de
> [binwiederhier/ntfy-android](https://github.com/binwiederhier/ntfy-android),
> licenciado sob a Apache License 2.0 (ver
> [`android-ntfy-fork/LICENSE`](android-ntfy-fork/LICENSE)). Os avisos
> originais são preservados.
