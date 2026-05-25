# REAL COMMUNITY — Bot de Discord

Bot de suporte e vendas com sistema de tickets completo.

## Funcionalidades

- `/ticket` — Abre ticket de suporte (canal privado)
- `/close` — Fecha ticket e gera transcript (HTML + TXT)
- `/blacklist add/remove/list` — Gerencia blacklist
- `/stats` — Estatísticas semanais (tickets + vendas)
- `/sale` — Registra uma venda
- Auto-close de tickets inativos
- Persistência SQLite (sobrevive restart)
- Transcript enviado na DM do usuário ao fechar

## Setup

### 1. Instalar dependências
```
npm install
```

### 2. Configurar .env
```
copy .env.example .env
```
Edita o `.env` com o token do bot e os IDs do servidor.

### 3. Registrar slash commands
```
node deploy-commands.js
```

### 4. Iniciar o bot
```
node index.js
```

## Estrutura

```
├── index.js              # Arquivo principal
├── database.js           # SQLite
├── deploy-commands.js    # Registra slash commands
├── commands/
│   ├── ticket.js         # /ticket
│   ├── close.js          # /close
│   ├── blacklist.js      # /blacklist
│   ├── stats.js          # /stats
│   └── sale.js           # /sale
├── utils/
│   └── transcript.js     # Gerador de transcripts
├── transcripts/          # Transcripts salvos
├── .env.example
└── package.json
```
