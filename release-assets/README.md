# `release-assets/` — o APK de cada versão, versionado com o código

Cada pasta é uma tag deste repositório e guarda o `fim.apk` exatamente como publicado na
release. Os hashes estão em `SHA256SUMS` — compare antes de instalar:

```bash
sha256sum -c SHA256SUMS
```

Todos foram assinados com o mesmo certificado, então a atualização instala por cima sem
perder nada. A versão 1.x é o fork do ntfy (ver [`../android-ntfy-fork/`](../android-ntfy-fork)).

> Por que versionar 24 MB de APK? Porque o APK **é** o produto no Android: versionado com o
> código, ele nunca some por causa da retenção de artefatos, e cada tag fica ligada à build
> que gerou o binário.

| Versão | Origem | Tamanho |
|---|---|---|
| `v2.0.0` | antigo repositório `fim-app` | 4,9 MB |
| `v2.1.0` | antigo repositório `fim-app` | 4,9 MB |
| `v2.1.1` | antigo repositório `fim-app` | 4,9 MB |
| `v1.25.2-fim.1` | antigo repositório `fim-android` (fork do ntfy) | 8,8 MB |
