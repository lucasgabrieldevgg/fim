# Histórico de versões e de onde cada uma veio

O Fim! já existiu em **três repositórios**. Em 11/12/2026 eles foram fundidos neste
monorepo (`fim`), com as releases e todo o código preservados. Esta página registra o
que veio de onde — para auditoria, para downloads antigos continuarem acháveis e para
quem quiser conferir o passado.

| Repositório antigo | O que era | Hoje |
|---|---|---|
| [`fim`](https://github.com/lucasgabrieldevgg/fim) | Repositório principal (painel web + API) | continua, agora como monorepo |
| `fim-app` *(arquivado)* | App Android nativo (Java), a partir da 2.0 | [`android/`](../android) |
| `fim-android` *(arquivado)* | Fork do ntfy-android 1.25.2, a versão 1.x | [`android-ntfy-fork/`](../android-ntfy-fork) |

## Releases de cada repositório antigo

### `fim-app` — app Android nativo

| Tag | Título | APK |
|---|---|---|
| `v2.0.0` | Fim! Android 2.0 — app próprio, enxuto | [download](https://github.com/lucasgabrieldevgg/fim/releases/tag/v2.0.0) |
| `v2.1.0` | Fim! Android 2.1 — crie o código dentro do app | [download](https://github.com/lucasgabrieldevgg/fim/releases/tag/v2.1.0) |
| `v2.1.1` | Fim! Android v2.1.1 — correção do status piscando | [download](https://github.com/lucasgabrieldevgg/fim/releases/tag/v2.1.1) |

As tags foram mantidas iguais e cada release continua com o **APK original, byte a
byte** (conferido pelo `SHA256SUMS`), assinado com o mesmo certificado do app atual.

### `fim-android` — fork do ntfy (1.x)

| Tag | Título | APK |
|---|---|---|
| `v1.25.2-fim.1` | Fim! 1.25.2-fim.1 — primeiro APK, fork do ntfy-android | [download](https://github.com/lucasgabrieldevgg/fim/releases/tag/v1.25.2-fim.1) |

O fork completo (59 branches, 70 tags upstream) foi copiado para
[`android-ntfy-fork/`](../android-ntfy-fork). As tags upstream *não* foram trazidas para
este repositório para não colidir com o versionamento do Fim!.

### `fim` — painel web

O painel web nunca teve release própria; ele é publicado continuamente na
[fim-flax.vercel.app](https://fim-flax.vercel.app). A partir da fusão, a versão do Fim!
aparece nas tags deste repositório.

## Numeração

O app Android vinha em 2.x e o Fim! como um todo não tinha versão. Para unificar, a
primeira release do Fim! consolidado é **`v7.0.0`** (publicada em 11/12/2026) — as
anteriores (`v2.x`) continuam listadas acima e abaixo com o mesmo número, de propósito:
uma pessoa que tem a 2.1.1 instalada atualiza para a 7.0.0 sem perder nada, porque o
`applicationId` e a assinatura não mudaram.

## Licença

Tudo neste repositório é MIT, exceto [`android-ntfy-fork/`](../android-ntfy-fork), que
continua Apache 2.0 (© Philip C. Heckel e contribuidores).
