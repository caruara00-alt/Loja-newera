# 🛒 Loja New Era — Bot de Discord

Bot de suporte e vendas para a Loja New Era com sistema de tickets completo.

## Funcionalidades

- **🎫 Sistema de Tickets** — Slash command `/ticket` para abrir tickets de suporte
- **📋 Transcript** — Salva a conversa do ticket em HTML e TXT ao fechar
- **⏰ Auto-close** — Fecha tickets inativos automaticamente após X horas
- **💾 Persistência** — Tickets salvos no banco de dados SQLite (sobrevive restart do bot)
- **🚫 Blacklist** — Bloqueia usuários que abusam do sistema de tickets
- **📊 Estatísticas** — Relatório semanal de tickets abertos/fechados e vendas
- **💰 Registro de Vendas** — Comando `/sale` para registrar vendas

## Comandos

| Comando | Descrição | Permissão |
|---------|-----------|-----------|
| `/ticket [assunto]` | Abre um ticket de suporte | Todos |
| `/close` | Fecha o ticket atual | Dono do ticket / Staff |
| `/blacklist add <usuario> [motivo]` | Adiciona à blacklist | Staff |
| `/blacklist remove <usuario>` | Remove da blacklist | Staff |
| `/blacklist list` | Lista a blacklist | Staff |
| `/stats` | Estatísticas da semana | Staff |
| `/sale [cliente]` | Registra uma venda | Staff |

## Setup

### 1. Pré-requisitos
- [Node.js](https://nodejs.org/) v18+
- Um bot no [Discord Developer Portal](https://discord.com/developers/applications)

### 2. Instalação

```bash
git clone https://github.com/caruara00-alt/Loja-newera.git
cd Loja-newera
npm install
```

### 3. Configuração

Copie o `.env.example` para `.env` e preencha:

```bash
cp .env.example .env
```

| Variável | Descrição |
|----------|-----------|
| `DISCORD_TOKEN` | Token do bot |
| `CLIENT_ID` | ID do aplicativo do bot |
| `GUILD_ID` | ID do servidor (opcional, para registro rápido de comandos) |
| `TICKET_CATEGORY_ID` | ID da categoria onde tickets serão criados |
| `STAFF_ROLE_ID` | ID do cargo de staff que pode ver tickets |
| `INACTIVE_HOURS` | Horas sem atividade para fechar ticket (padrão: 24) |

### 4. Registrar comandos

```bash
npm run deploy-commands
```

### 5. Iniciar o bot

```bash
npm start
```

## Estrutura do Projeto

```
├── src/
│   ├── index.js              # Arquivo principal do bot
│   ├── database.js           # Configuração do SQLite
│   ├── deploy-commands.js    # Script para registrar slash commands
│   ├── commands/
│   │   ├── ticket.js         # /ticket
│   │   ├── close.js          # /close
│   │   ├── blacklist.js      # /blacklist
│   │   ├── stats.js          # /stats
│   │   └── sale.js           # /sale
│   ├── events/
│   │   ├── ready.js          # Evento de bot online
│   │   ├── interactionCreate.js  # Handler de interações
│   │   └── buttons/
│   │       └── close.js      # Botão de fechar ticket
│   └── utils/
│       └── transcript.js     # Gerador de transcripts
├── transcripts/              # Transcripts salvos (gitignored)
├── .env.example              # Exemplo de variáveis de ambiente
├── .gitignore
├── package.json
└── README.md
```
