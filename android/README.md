# 🏁 Fim! para Android

O app Android do [Fim!](https://fim-flax.vercel.app) — o aviso de "tarefa concluída"
para quem usa agentes de IA. Manda o agente trabalhar, vai tomar um café: quando ele
termina, **o celular avisa** na hora, como notificação.

Diferente do painel web (que vive numa aba do navegador), o app mantém uma conexão em
tempo real com o ntfy.sh direto do sistema — funciona com o app fechado e a tela
apagada.

> Este repositório é o monorepo do **Fim!**: o painel web está em [`web/`](../web),
> o fork completo do ntfy (a versão 1.x do app) em [`android-ntfy-fork/`](../android-ntfy-fork)
> e este app, que é o produto principal, aqui.

## Instalar

1. Baixe o APK: **[Releases do Fim!](https://github.com/lucasgabrieldevgg/fim/releases/latest)**
   (o pacote `fim.apk` do app nativo).
2. Instale — o Android pede permissão para instalar apps de fontes desconhecidas (normal fora da Play Store).
3. Abra o Fim! e toque em **Criar um código agora**: o app gera um código seguro na hora,
   com botão de copiar e link para as instruções do agente. (Também dá para colar um código
   que você já criou no site.) Depois, toque em **Começar a escutar**.

Pronto: cada aviso que a IA enviar aparece como push no celular, com o título e a mensagem
que ela escolheu.

Versões anteriores à 7.0 ficaram público em `fim-app` / `fim-android`, agora fundidos neste
repositório. Todas as releases continuam disponíveis na mesma página, com o mesmo
certificado de assinatura — a atualização instala por cima sem perder nada.

### ⚠️ Sobre o aviso do Play Protect

> Na instalação, o **Google Play Protect pode avisar que o app é "desconhecido" ou até "nocivo"**.
> **É um falso positivo** — comportamento padrão para qualquer APK distribuído fora da
> Play Store, não um problema deste app. O Fim! não coleta nada: não tem analytics, não
> tem anúncio, não lê contato nem arquivo — a única coisa que ele faz é escutar o seu
> código no ntfy.sh e transformar mensagens em notificações.
>
> Se quiser conferir com os próprios olhos (ou com os do seu agente):
> - **Peça pro seu agente de IA auditar** — um prompt pronto:
>   *"Clone https://github.com/lucasgabrieldevgg/fim, leia todo o código-fonte em `android/` e me diga se o app coleta dados, envia informações para terceiros ou tem comportamento suspeito. Depois baixe o APK da release e compare."*
> - O código-fonte inteiro está nesta pasta — são ~6 arquivos Java, dá pra ler em minutos.
> - Se o Play Protect travar a instalação: toque em **Mais detalhes → Instalar mesmo assim**.

## O que tem dentro (e o que não tem)

Feito para ser simples de propósito. Só o que a gente precisa:

- ✅ Colar o código e escutar (WebSocket no ntfy.sh, reconexão automática com backoff)
- ✅ Criar o código dentro do próprio app (gera, registra no painel, botão copiar)
- ✅ Push como notificação do sistema, mesmo com app fechado (serviço em primeiro plano)
- ✅ Histórico dos últimos 100 avisos no próprio app
- ✅ Backfill: na primeira conexão, puxa o histórico do painel web
- ✅ Indicador de status (Ao vivo / Conectando / Sem internet) e auto-start depois do boot
- ❌ Sem login, sem conta, sem configuração além do código
- ❌ Sem Firebase/Google services (push é WebSocket direto, igual sabor F-Droid do ntfy)
- ❌ Sem telemetria, anúncios ou permissões exóticas

APK de ~5 MB, `minSdk 26` (Android 8.0+), `targetSdk 36`.

## Como funciona

```
Agente de IA ── POST /api/notify ──► Fim! web (Vercel) ── relay ──► ntfy.sh
                                                                        │
Celular (app Fim!) ◄──── WebSocket wss://ntfy.sh/<seu-código>/ws ◄──────┘
```

O tópico do ntfy é o **próprio código do Fim!** — o app assina o WebSocket do tópico,
e cada mensagem vira uma notificação. O código do tópico é o segredo: quem não o tem,
não recebe nada.

## Buildar você mesmo

Requisitos: JDK 17+, Android SDK 36, Gradle 8.13+.

```bash
git clone https://github.com/lucasgabrieldevgg/fim
cd fim/android
./gradlew assembleRelease   # ou gradle assembleRelease
```

O APK sai em `app/build/outputs/apk/release/`. Assine com o seu keystore antes de
instalar (apksigner/Android Studio). O GitHub Actions também builda o app a cada push e
versiona o APK em `release-assets/` a cada release.

## Créditos

- O push em tempo real roda sobre a infraestrutura pública do [ntfy.sh](https://ntfy.sh),
  do [binwiederhier](https://github.com/binwiederhier) — considere [apoiar o projeto](https://github.com/sponsors/binwiederhier).
- A versão 1.x deste app era um fork direto do [ntfy-android](https://github.com/binwiederhier/ntfy-android)
  (Apache 2.0) — os créditos e o fork continuam em [`android-ntfy-fork/`](../android-ntfy-fork).
  A partir da 2.0 o app é original, escrito do zero (MIT).
- App web e API: [`web/`](../web) · site: https://fim-flax.vercel.app

## Licença

[MIT](LICENSE)
