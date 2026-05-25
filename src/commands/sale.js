const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { statsQueries } = require('../database');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('sale')
    .setDescription('Registra uma venda')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
    .addUserOption(opt =>
      opt.setName('cliente').setDescription('Cliente da venda').setRequired(false),
    ),

  async execute(interaction) {
    const client = interaction.options.getUser('cliente');
    const userId = client ? client.id : interaction.user.id;

    statsQueries.log.run('sale', userId, interaction.guild.id);

    await interaction.reply({
      embeds: [{
        title: '💰 Venda Registrada',
        color: 0x00ff00,
        fields: [
          {
            name: 'Cliente',
            value: client ? `<@${client.id}>` : 'Não especificado',
            inline: true,
          },
          { name: 'Registrado por', value: `<@${interaction.user.id}>`, inline: true },
        ],
        timestamp: new Date().toISOString(),
      }],
    });
  },
};
