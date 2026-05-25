const { Client, GatewayIntentBits, Collection, Events } = require('discord.js');
const fs = require('fs');
const path = require('path');
const { ticketQueries } = require('./database');

require('dotenv').config();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

client.commands = new Collection();

const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(f => f.endsWith('.js'));

for (const file of commandFiles) {
  const command = require(path.join(commandsPath, file));
  if (command.data && command.execute) {
    client.commands.set(command.data.name, command);
  }
}

const eventsPath = path.join(__dirname, 'events');
const eventFiles = fs.readdirSync(eventsPath).filter(f => f.endsWith('.js'));

for (const file of eventFiles) {
  const event = require(path.join(eventsPath, file));
  if (event.once) {
    client.once(event.name, (...args) => event.execute(...args));
  } else {
    client.on(event.name, (...args) => event.execute(...args));
  }
}

// Auto-close inactive tickets
const INACTIVE_HOURS = parseInt(process.env.INACTIVE_HOURS || '24', 10);

setInterval(async () => {
  try {
    const inactiveTickets = ticketQueries.getInactive.all(`-${INACTIVE_HOURS}`);

    for (const ticket of inactiveTickets) {
      const guild = client.guilds.cache.get(ticket.guild_id);
      if (!guild) continue;

      const channel = guild.channels.cache.get(ticket.channel_id);
      if (!channel) {
        ticketQueries.close.run(ticket.channel_id);
        continue;
      }

      const messages = await channel.messages.fetch({ limit: 1 });
      const lastMessage = messages.first();

      if (!lastMessage) continue;

      const hoursSinceLastMessage =
        (Date.now() - lastMessage.createdTimestamp) / (1000 * 60 * 60);

      if (hoursSinceLastMessage >= INACTIVE_HOURS) {
        await channel.send({
          embeds: [{
            title: '🔒 Ticket Fechado por Inatividade',
            description: `Este ticket foi fechado automaticamente por não ter atividade nas últimas **${INACTIVE_HOURS} horas**.`,
            color: 0xff9900,
            timestamp: new Date().toISOString(),
          }],
        });

        const { generateTranscript } = require('./utils/transcript');
        await generateTranscript(channel, ticket);

        ticketQueries.close.run(ticket.channel_id);

        setTimeout(() => channel.delete().catch(() => {}), 5000);
      }
    }
  } catch (err) {
    console.error('Erro ao verificar tickets inativos:', err);
  }
}, 5 * 60 * 1000); // verifica a cada 5 minutos

client.login(process.env.DISCORD_TOKEN);
