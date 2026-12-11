# Fim! · painel web e API

Este é o lado web do **Fim!** (veja o [README principal](../README.md)): landing, painel ao
vivo, instruções para o agente e a API REST que a IA chama. Um Next.js 16 (App Router,
Turbopack) com TypeScript, Tailwind, shadcn/ui e Prisma.

Publicado em <https://fim-flax.vercel.app>.

## Rodar localmente

```bash
npm install        # ou bun install
npm run db:push    # cria o banco SQLite (Prisma)
npm run dev        # http://localhost:3000
```

Variáveis:

```bash
DATABASE_URL=file:./db/custom.db   # local; em produção pode ser file:/tmp/fim.db
```

## Deploy na Vercel

1. Importe este repositório na Vercel.
2. Em **Settings → General → Root Directory**, escolha `web`. O Next.js é detectado
   automaticamente e o build padrão (`next build`) dá conta.
3. Em **Environment Variables**, adicione `DATABASE_URL=file:/tmp/fim.db`.

O disco serverless é efêmero: o histórico do banco dura enquanto a instância estiver quente.
O aviso ao vivo (SSE) e o relay para o ntfy.sh não dependem do banco. Para histórico
durável, troque o provider do Prisma (Turso/Neon) — mudança pequena no `schema.prisma`.

## API

| Rota | Método | Para que serve |
|---|---|---|
| `/api/notify` | `POST` | O agente avisa que terminou. Valida, salva (melhor esforço) e repassa ao ntfy.sh. |
| `/api/history` | `GET`, `DELETE` | Histórico de avisos de um código. |
| `/api/codes` | `POST`, `GET` | Registra/consulta um código (usado pela landing e pelo app Android). |

Campos de `/api/notify`: `code` (obrigatório, 4–64 caracteres `a-z0-9-_`), `title`
(120 caracteres) e `message` (1000 caracteres).

```bash
curl -X POST https://fim-flax.vercel.app/api/notify \
  -H "Content-Type: application/json" \
  -d '{"code":"fim-k7mq92xb4p8n","title":"Relatório pronto","message":"PDF salvo em /downloads."}'
```

## Estrutura

```
src/app/                # rotas (App Router) + APIs      prisma/schema.prisma  # modelos Code e Notification
src/components/fim/     # landing, painel, instruções, como funciona
src/lib/fim-shared.ts   # regras compartilhadas (código, limites, instruções do agente)
public/                 # ícones e manifest do PWA
```

## Scripts úteis

| Comando | O que faz |
|---|---|
| `npm run dev` | servidor de desenvolvimento (porta 3000) |
| `npm run build` | build de produção (standalone) |
| `npm run start` | roda o build de produção |
| `npm run lint` | ESLint |
| `npm run db:push` | aplica o schema no SQLite |
