# Fim! — contexto

Seu agente de IA terminou, você fica sabendo na hora: painel web + app
Android + API REST num app só, sem cadastro, sem login, sem rastreamento
(ver `README.md`).

- `web/` — painel web e API REST (Next.js; scripts em `web/package.json`:
  `dev` sobe em `localhost:3000`, `build`, `start`, `lint`).
- `android/` — app Android nativo (Java), buildado no CI
  (`.github/workflows/`).
- `android-ntfy-fork/` — fork do ntfy-android 1.25.2 usado na versão 1.x,
  sob Apache 2.0; mantido por créditos. Não mexa sem pedido explícito.
- `release-assets/` — APKs versionados; não apague nem mova sem pedido.
- O código do canal é a chave: trate como senha; nunca exponha códigos reais
  em commits, logs ou exemplos novos.

# Regras de design
- Nada de gradiente roxo/azul genérico; use cores sólidas com contraste de verdade.
- Nada de fonte padrão sem graça; escolha uma fonte com personalidade pros títulos.
- Nada de hero centralizado com título genérico; layout assimétrico, texto à esquerda.
- Nada de emoji como ícone; use formas, linhas ou SVG simples.
- Nada de cards todos iguais em fileira; varie tamanhos e espaçamentos.

## Identidade
- Marca: check esmeralda que termina no ponto do "!" sobre zinco sólido (`web/public/logo.svg`); Space Grotesk + JetBrains Mono; UI em pt-BR (audiência local). Ícones raster (`icon-192/512.png`, APK) ainda têm o render antigo — regenerar a partir do `logo.svg` numa passada com acesso a binário.
