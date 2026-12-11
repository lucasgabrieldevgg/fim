# Como o Fim! funciona

O Fim! é uma ponte entre o seu agente de IA e você. Nada de servidor para instalar,
nada de cadastro: a IA faz **uma requisição REST** e você recebe o aviso no navegador
e, se quiser, no celular.

## O fluxo em quatro passos

1. **Você cria um canal.** O código (ex.: `fim-k7mq92xb4p8n`) identifica seus avisos
   e funciona como chave secreta. Gere no [app web](https://fim-flax.vercel.app) ou
   dentro do app Android (*Criar um código agora*).
2. **O agente aprende a avisar.** Você copia o bloco de instruções da página
   `#/agente/<código>` e cola nas regras do agente. Ele passa a terminar cada tarefa
   com um `POST /api/notify` contendo código, título e mensagem.
3. **O servidor registra e repassa.** O aviso vai para o histórico (SQLite via Prisma,
   melhor esforço) e é repassado ao [ntfy.sh](https://ntfy.sh), o serviço de push
   gratuito e open source usado por baixo.
4. **Você é avisado.** A aba do painel recebe em tempo real (SSE + polling de 5 s como
   plano B), mostra o título escolhido pela IA, dispara a notificação do sistema e toca
   o som configurado (ding ou alarme contínuo). O celular recebe push mesmo com o app
   fechado.

## Por que dois canais (aba aberta + celular)

- A **aba** é o alto-falante do computador: alarme, notificação, título piscando.
- O **app Android** usa WebSocket direto no ntfy.sh dentro de um serviço em primeiro
  plano: avisa com o app fechado e a tela apagada.

Se você fechar a aba, o celular continua recebendo. Por isso a recomendação é ter os dois.

## Modo direto (sem depender do site)

O agente também pode publicar direto no ntfy.sh — útil quando o agente não tem acesso à
sua instância do Fim!:

```bash
curl -s -H "Title: <resumo curto>" -d "<o que foi feito>" https://ntfy.sh/<seu-código>
```

O app Android e o painel escutam esse mesmo tópico, então o efeito é idêntico.

## Privacidade

- Sem login, sem conta, sem analytics, sem anúncio.
- O banco guarda apenas código, título, mensagem e data do aviso.
- O código é a chave: quem não o conhece não consegue enviar avisos nem ler o histórico.
