const {
  SlashCommandBuilder,
  ChannelType,
  PermissionFlagsBits,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require('discord.js');
const { ticketQueries, blacklistQueries, statsQueries } = require('../database');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ticket')
    .setDescription('Abre um ticket de suporte')
    .addStringOption(option =>
      option
        .setName('assunto')
        .setDescription('Assunto do ticket')
        .setRequired(false),
    ),

  async execute(interaction) {
    const blocked = blacklistQueries.check.get(interaction.user.id);
    if (blocked) {
      return interaction.reply({
        content: `❌ Você está na blacklist e não pode abrir tickets.\n**Motivo:** ${blocked.reason}`,
        ephemeral: true,
      });
    }

    const existingTicket = ticketQueries.findOpenByUser.get(interaction.user.id);
    if (existingTicket) {
      return interaction.reply({
        content: `❌ Você já tem um ticket aberto: <#${existingTicket.channel_id}>`,
        ephemeral: true,
      });
    }

    const subject = interaction.options.getString('assunto') || 'Suporte Geral';
    const categoryId = process.env.TICKET_CATEGORY_ID;
    const staffRoleId = process.env.STAFF_ROLE_ID;

    const channel = await interaction.guild.channels.create({
      name: `ticket-${interaction.user.username}`,
      type: ChannelType.GuildText,
      parent: categoryId || undefined,
      permissionOverwrites: [
        {
          id: interaction.guild.id,
          deny: [PermissionFlagsBits.ViewChannel],
        },
        {
          id: interaction.user.id,
          allow: [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.SendMessages,
            PermissionFlagsBits.ReadMessageHistory,
            PermissionFlagsBits.AttachFiles,
          ],
        },
        ...(staffRoleId
          ? [{
              id: staffRoleId,
              allow: [
                PermissionFlagsBits.ViewChannel,
                PermissionFlagsBits.SendMessages,
                PermissionFlagsBits.ReadMessageHistory,
                PermissionFlagsBits.ManageMessages,
              ],
            }]
          : []),
      ],
    });

    ticketQueries.create.run(
      channel.id,
      interaction.user.id,
      interaction.guild.id,
      subject,
    );
    statsQueries.log.run('ticket_created', interaction.user.id, interaction.guild.id);

    const closeButton = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('close_ticket')
        .setLabel('Fechar Ticket')
        .setStyle(ButtonStyle.Danger)
        .setEmoji('🔒'),
    );

    await channel.send({
      content: `<@${interaction.user.id}>`,
      embeds: [{
        title: '🎫 Ticket Aberto',
        description: `Bem-vindo ao seu ticket! Um membro da equipe irá te atender em breve.`,
        color: 0x00bfff,
        fields: [
          { name: 'Assunto', value: subject, inline: true },
          { name: 'Aberto por', value: `<@${interaction.user.id}>`, inline: true },
        ],
        timestamp: new Date().toISOString(),
      }],
      components: [closeButton],
    });

    await interaction.reply({
      content: `✅ Ticket criado com sucesso! <#${channel.id}>`,
      ephemeral: true,
    });
  },
};
