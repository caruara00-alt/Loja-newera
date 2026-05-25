const {
  Client,
  GatewayIntentBits,
  Collection,
  Events,
  ActivityType,
  ChannelType,
  PermissionFlagsBits,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  SlashCommandBuilder,
  AttachmentBuilder,
} = require('discord.js');
const fs = require('fs');
const path = require('path');
const { db, ticketQueries, blacklistQueries, statsQueries } = require('./database');
const { generateTranscript } = require('./utils/transcript');

require('dotenv').config();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

client.commands = new Collection();

// Load commands
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(f => f.endsWith('.js'));
for (const file of commandFiles) {
  const command = require(path.join(commandsPath, file));
  if (command.data && command.execute) {
    client.commands.set(command.data.name, command);
  }
}

// ============ EVENTS ============

client.once(Events.ClientReady, () => {
  console.log(`✅ Bot online como ${client.user.tag}`);
  console.log(`🎫 Comandos: /ticket · /close · /blacklist · /stats · /sale`);
  console.log(`💾 Banco de dados SQLite ativo`);
  client.user.setActivity('REAL COMMUNITY | /ticket', {
    type: ActivityType.Watching,
  });
});

client.on(Events.InteractionCreate, async interaction => {
  // Slash commands
  if (interaction.isChatInputCommand()) {
    const command = client.commands.get(interaction.commandName);
    if (!command) return;

    try {
      await command.execute(interaction);
    } catch (error) {
      console.error(`❌ Erro no comando ${interaction.commandName}:`, error);
      const reply = {
        content: '❌ Ocorreu um erro ao executar este comando.',
        ephemeral: true,
      };
      if (interaction.replied || interaction.deferred) {
        await interaction.followUp(reply);
      } else {
        await interaction.reply(reply);
      }
    }
  }

  // Button interactions
  if (interaction.isButton()) {
    if (interaction.customId === 'close_ticket') {
      const ticket = ticketQueries.findByChannel.get(interaction.channel.id);
      if (!ticket) {
        return interaction.reply({ content: '❌ Este canal não é um ticket.', ephemeral: true });
      }
      if (ticket.status === 'closed') {
        return interaction.reply({ content: '❌ Este ticket já está fechado.', ephemeral: true });
      }

      await interaction.reply({
        embeds: [{
          title: '🔒 Fechando Ticket...',
          description: 'Gerando transcript e fechando o ticket...',
          color: 0xff0000,
        }],
      });

      const result = await generateTranscript(interaction.channel, ticket);
      if (result) {
        const attachment = new AttachmentBuilder(result.htmlBuffer, {
          name: `transcript-ticket-${ticket.id}.html`,
        });
        try {
          const user = await interaction.client.users.fetch(ticket.user_id);
          await user.send({
            embeds: [{
              title: '📋 Transcript do Ticket',
              description: `Seu ticket **#${ticket.id}** foi fechado. Segue o transcript da conversa.`,
              color: 0x00ff00,
              fields: [
                { name: 'Assunto', value: ticket.subject, inline: true },
                { name: 'Fechado por', value: `<@${interaction.user.id}>`, inline: true },
              ],
            }],
            files: [attachment],
          });
        } catch {
          // user may have DMs disabled
        }
      }

      ticketQueries.close.run(interaction.channel.id);
      statsQueries.log.run('ticket_closed', ticket.user_id, interaction.guild.id);
      setTimeout(() => interaction.channel.delete().catch(() => {}), 5000);
    }
  }
});

// ============ AUTO-CLOSE INACTIVE TICKETS ============

const INACTIVE_HOURS = parseInt(process.env.INACTIVE_HOURS || '24', 10);

setInterval(async () => {
  try {
    const openTickets = ticketQueries.getAllOpen.all();

    for (const ticket of openTickets) {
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

        await generateTranscript(channel, ticket);
        ticketQueries.close.run(ticket.channel_id);
        statsQueries.log.run('ticket_closed', ticket.user_id, ticket.guild_id);

        setTimeout(() => channel.delete().catch(() => {}), 5000);
      }
    }
  } catch (err) {
    console.error('❌ Erro ao verificar tickets inativos:', err);
  }
}, 5 * 60 * 1000);

// ============ START ============

client.login(process.env.DISCORD_TOKEN);
