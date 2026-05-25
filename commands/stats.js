const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { statsQueries } = require('../database');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('stats')
    .setDescription('Estatísticas de tickets e vendas da semana')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

  async execute(interaction) {
    const guildId = interaction.guild.id;

    const ticketsCreated = statsQueries.weeklyTickets.get(guildId).total;
    const ticketsClosed = statsQueries.weeklyClosedTickets.get(guildId).total;
    const sales = statsQueries.weeklySales.get(guildId).total;
    const topUsers = statsQueries.topUsers.all(guildId);

    const topList =
      topUsers.length > 0
        ? topUsers.map((u, i) => `**${i + 1}.** <@${u.user_id}> — ${u.total} ticket(s)`).join('\n')
        : 'Nenhum ticket nesta semana';

    await interaction.reply({
      embeds: [{
        title: '📊 Estatísticas da Semana — REAL COMMUNITY',
        color: 0x00bfff,
        fields: [
          { name: '🎫 Tickets Abertos', value: `${ticketsCreated}`, inline: true },
          { name: '🔒 Tickets Fechados', value: `${ticketsClosed}`, inline: true },
          { name: '💰 Vendas', value: `${sales}`, inline: true },
          { name: '👤 Top Usuários (tickets)', value: topList },
        ],
        footer: { text: 'Dados dos últimos 7 dias' },
        timestamp: new Date().toISOString(),
      }],
    });
  },
};
