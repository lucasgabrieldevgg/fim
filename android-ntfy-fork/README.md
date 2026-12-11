# Fim! 1.x — fork do ntfy para Android

Esta pasta é o **fork completo do [ntfy-android](https://github.com/binwiederhier/ntfy-android) 1.25.2**
(© Philip C. Heckel e contribuidores, licença **Apache 2.0** — ver [`LICENSE`](LICENSE)) que serviu
de base para a versão 1.x do app Fim! (release `v1.25.2-fim.1`).

Ele continua aqui por três motivos:

1. **Licença e créditos** — o código upstream é Apache 2.0 e as alterações estão documentadas em
   [`FIM_FORK.md`](FIM_FORK.md), como a licença exige (§4(b)).
2. **Auditoria** — quem quiser comparar o app original (escrito do zero, em [`../android`](../android))
   com a base que o inspirou consegue fazê-lo.
3. **Usuários da 1.x** — o APK continua publicado nas [releases do Fim!](https://github.com/lucasgabrieldevgg/fim/releases)
   para quem quiser todos os recursos do ntfy.

A partir da 2.0 do app (hoje a versão **7.0** do Fim!) o celular usa o app nativo em
[`../android`](../android) — ~5 MB, sem Firebase, feito só para o fluxo do Fim!. Ele usa o mesmo
`applicationId` (`gg.lucasgabrieldevgg.fim`) e o mesmo certificado de assinatura, então instala por
cima da 1.x.

## Sobre o ntfy

This is the Android app for [ntfy](https://github.com/binwiederhier/ntfy) ([ntfy.sh](https://ntfy.sh)).
You can find the app in [F-Droid](https://f-droid.org/packages/io.heckel.ntfy/) or the
[Play Store](https://play.google.com/store/apps/details?id=io.heckel.ntfy).

If you're downloading the APKs from GitHub, they are signed with a certificate with the following
SHA-256 fingerprint: `6e145d7ae685eff75468e5067e03a6c3645453343e4e181dac8b6b17ff67489d`.

### Build

For up-to-date building instructions, please see the [official docs](https://docs.ntfy.sh/develop/#android-app).

```bash
./gradlew :app:assembleFdroidRelease   # sem Firebase, push via conexão própria em segundo plano
```

### Translations

Upstream translations live on [Weblate](https://hosted.weblate.org/projects/ntfy/); participate at
<https://hosted.weblate.org/engage/ntfy/>.

Made with ❤️ by Philipp C. Heckel, distributed under the Apache License 2.0. Consider
[sponsoring ntfy](https://github.com/sponsors/binwiederhier).
