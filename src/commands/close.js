const { SlashCommandBuilder, PermissionFlagsBits, AttachmentBuilder } = require('discord.js');
const { ticketQueries, statsQueries } = require('../database');
const { generateTranscript } = require('../utils/transcript');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('close')
    .setDescription('Fecha o ticket atual'),

  async execute(interaction) {
    const ticket = ticketQueries.findByChannel.get(interaction.channel.id);

    if (!ticket) {
      return interaction.reply({
        content: '❌ Este canal não é um ticket.',
        ephemeral: true,
      });
    }

    if (ticket.status === 'closed') {
      return interaction.reply({
        content: '❌ Este ticket já está fechado.',
        ephemeral: true,
      });
    }

    const isOwner = ticket.user_id === interaction.user.id;
    const isStaff = interaction.member.permissions.has(PermissionFlagsBits.ManageChannels);

    if (!isOwner && !isStaff) {
      return interaction.reply({
        content: '❌ Apenas o dono do ticket ou staff pode fechar.',
        ephemeral: true,
      });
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
            description: `Seu ticket **#${ticket.id}** foi fechado. Segue o transcript.`,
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
  },
};
