[🇧🇷 Português](README.pt-BR.md)

<div align="center">

<img src="web/public/logo.svg" alt="Fim! logo" width="96" height="96" />

# Fim!

**Your AI agent finished. You hear about it right away.**

Web panel + Android app + REST API, in a single app. No sign-up, no login, no tracking.

[![Site](https://img.shields.io/badge/site-fim--flax.vercel.app-16A34A?logo=vercel&logoColor=white)](https://fim-flax.vercel.app)
[![Release](https://img.shields.io/github/v/release/lucasgabrieldevgg/fim?label=release&color=16A34A&logo=android&logoColor=white)](https://github.com/lucasgabrieldevgg/fim/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/lucasgabrieldevgg/fim/fim.apk?label=downloads%20fim.apk&color=16A34A)](https://github.com/lucasgabrieldevgg/fim/releases/latest)
[![CI](https://img.shields.io/github/actions/workflow/status/lucasgabrieldevgg/fim/android.yml?branch=main&label=android&color=16A34A)](https://github.com/lucasgabrieldevgg/fim/actions/workflows/android.yml)
[![License](https://img.shields.io/badge/license-MIT-16A34A)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-16-16A34A?logo=nextdotjs&logoColor=white)](web)
[![Android](https://img.shields.io/badge/Android-8.0%2B%20%C2%B7%20~5%20MB-16A34A?logo=android&logoColor=white)](android)

[**Open the app**](https://fim-flax.vercel.app) · [**Download the APK**](https://github.com/lucasgabrieldevgg/fim/releases/latest) · [**How it works**](https://fim-flax.vercel.app/#/como-funciona)

</div>

---

## The problem

You set your AI agent to work — build, refactor, research, report — and end up staring
at the screen waiting. **Fim!** solves exactly one thing, and solves it well: the agent's
**last action** before finishing is a REST request, and you get notified right away, in
the browser and on your phone, with whatever title the AI itself chooses.

```bash
curl -s -X POST https://fim-flax.vercel.app/api/notify \
  -H "Content-Type: application/json" \
  -d '{"code":"fim-k7mq92xb4p8n","title":"Build pronto ✅","message":"Testes 128/128. Deploy feito."}'
```

## What the app is

| | What it does | Where |
|---|---|---|
| 🌐 **Web panel** | Landing page, live panel (SSE + polling), optional alarm, history, ready-to-paste agent instructions, installable PWA — and the REST API. | [`web/`](web) · [fim-flax.vercel.app](https://fim-flax.vercel.app) |
| 📱 **Android app** | Creates the code inside the app, listens to the channel in real time and notifies you — **with the app closed and the screen off**. ~5 MB, no Google services. | [`android/`](android) · [APK](https://github.com/lucasgabrieldevgg/fim/releases/latest) |
| 🔁 **ntfy fork (1.x)** | Version 1.x of the app was a fork of ntfy-android (Apache 2.0). Kept for credit and for anyone still using it. | [`android-ntfy-fork/`](android-ntfy-fork) |

## How it works

```
AI agent ──POST /api/notify──► Fim! (Next.js on Vercel)
                                    │
                                    ├─► history (Prisma/SQLite, best effort)
                                    ├─► live SSE to the open panel
                                    └─► relay ─► ntfy.sh (WebSocket)
                                                     │
                          ┌──────────────────────────┴──────────────────────────┐
                          ▼                                                     ▼
              Web panel (tab open)                              Fim! app on your phone
              system notification + alarm                       push, with the app closed
```

The **channel code** (e.g. `fim-k7mq92xb4p8n`) is both the topic name and your key:
whoever doesn't have it receives nothing.

## Get started in 3 steps

1. **Generate a code** in the [web app](https://fim-flax.vercel.app) (or tap *Create a code now* in the Android app).
2. **Paste the instructions** from the `#/agente/<your-code>` page into your agent's rules (Claude, Cursor, any agent with REST access).
3. **Keep an eye out:** leave the panel open and/or install the APK. The AI finishes, you get notified.

## Install the Android app

1. Download **`fim.apk`** from the [latest release](https://github.com/lucasgabrieldevgg/fim/releases/latest).
2. Install it (outside the Play Store, Android asks you to allow "unknown sources").
3. Tap **Create a code now** → **Start listening**.

APKs are signed in CI with the Fim! certificate (the key lives in the repository
secrets, never in git), so updates install over the previous version without losing anything.

- From [`v1.25.2-fim.1`](https://github.com/lucasgabrieldevgg/fim/releases/tag/v1.25.2-fim.1)
  (ntfy fork) to [`v7.0.0`](https://github.com/lucasgabrieldevgg/fim/releases/tag/v7.0.0):
  same certificate, each installed over the other.
- `v7.0.0` shipped signed with the CI debug key (a build mistake). If you have 2.x (or
  earlier), install [`v7.0.1`](https://github.com/lucasgabrieldevgg/fim/releases/tag/v7.0.1)
  over it as usual; if you did install 7.0.0, you need to **uninstall** once, because it
  used a different key. From 7.0.1 on, just update over the top.

> ⚠️ **Play Protect:** any APK outside the Play Store may show up as "unknown" or
> "harmful". It's a false positive. Fim! collects nothing: it only listens to your code on ntfy.sh.

## API

`POST /api/notify` — what the agent calls.

| Field | Required | Limit |
|---|---|---|
| `code` | yes | 4–64 characters (`a-z0-9-_`) |
| `title` | no (default: "Tarefa concluída") | 120 characters |
| `message` | no | 1000 characters |

Rate limit: 30 notifications per minute per code. Response: `{ok, saved, relayed, warning}`.

Other endpoints: `GET|DELETE /api/history?code=…&limit=…`, `POST|GET /api/codes`.

## Run locally

**Web panel** (Next.js 16, Node 20+ or Bun):

```bash
cd web
npm install            # or bun install
npm run db:push        # creates the SQLite database
npm run dev            # http://localhost:3000
```

To deploy on Vercel, import the repo and use **Root Directory = `web`**; the only variable
is `DATABASE_URL` (optional — without it, history is best effort; for durable history,
swap Prisma to Turso/Neon).

**Android app** (JDK 17+, Android SDK 36):

```bash
cd android
./gradlew assembleRelease   # APK in app/build/outputs/apk/release/
```

## Repository structure

```
fim/
├── web/                  # panel + API (Next.js 16, TypeScript, Tailwind, shadcn/ui, Prisma)
├── android/              # native Android app (Java, WebSocket on ntfy, FGS) — built in CI
├── android-ntfy-fork/    # fork of ntfy-android 1.25.2 used in version 1.x (Apache 2.0)
├── release-assets/       # APK of each version, versioned with the code
├── docs/
│   ├── COMO-FUNCIONA.md
│   └── RELEASES.md       # version history and where each one came from
└── .github/workflows/    # builds the APK on every push and publishes it to releases
```

## Security

- The code is the channel key: treat it like a password and use auto-generated codes.
- No login, no account, no analytics: the database stores only code, title, message and date.
- Sanitized input, rate limiting per code, and an ntfy relay with timeout and graceful degradation.

## Credits

- **ntfy / ntfy-android** — [Philipp C. Heckel (binwiederhier)](https://github.com/binwiederhier),
  Apache 2.0. Real-time push runs on the public [ntfy.sh](https://ntfy.sh) infrastructure;
  consider [sponsoring the project](https://github.com/sponsors/binwiederhier).
- UI and code polish applied the [craftsmanship](https://github.com/lucasgabrieldevgg/theskill) skill.
- This project once lived in three repositories (`fim`, `fim-app`, `fim-android`); all were
  merged here. The full history is in [docs/RELEASES.md](docs/RELEASES.md).
- The web deploy was done with the Vercel CLI (`vercel deploy --prod` from the repo root,
  with Root Directory = `web`); the Android app is built by GitHub Actions on every push.

## License

[MIT](LICENSE) · `android-ntfy-fork/` under Apache 2.0.

> `android-ntfy-fork/` is a fork of
> [binwiederhier/ntfy-android](https://github.com/binwiederhier/ntfy-android),
> licensed under the Apache License 2.0 (see
> [`android-ntfy-fork/LICENSE`](android-ntfy-fork/LICENSE)). The original
> notices are preserved.
