const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { blacklistQueries } = require('../database');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('blacklist')
    .setDescription('Gerencia a blacklist de tickets')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
    .addSubcommand(sub =>
      sub.setName('add').setDescription('Adiciona um usuário à blacklist')
        .addUserOption(opt => opt.setName('usuario').setDescription('Usuário').setRequired(true))
        .addStringOption(opt => opt.setName('motivo').setDescription('Motivo').setRequired(false)),
    )
    .addSubcommand(sub =>
      sub.setName('remove').setDescription('Remove um usuário da blacklist')
        .addUserOption(opt => opt.setName('usuario').setDescription('Usuário').setRequired(true)),
    )
    .addSubcommand(sub =>
      sub.setName('list').setDescription('Lista todos na blacklist'),
    ),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();

    if (sub === 'add') {
      const user = interaction.options.getUser('usuario');
      const reason = interaction.options.getString('motivo') || 'Sem motivo';
      blacklistQueries.add.run(user.id, reason, interaction.user.id);

      await interaction.reply({
        embeds: [{
          title: '🚫 Adicionado à Blacklist',
          color: 0xff0000,
          fields: [
            { name: 'Usuário', value: `<@${user.id}>`, inline: true },
            { name: 'Motivo', value: reason, inline: true },
            { name: 'Por', value: `<@${interaction.user.id}>`, inline: true },
          ],
        }],
      });
    } else if (sub === 'remove') {
      const user = interaction.options.getUser('usuario');
      const exists = blacklistQueries.check.get(user.id);
      if (!exists) {
        return interaction.reply({ content: '❌ Este usuário não está na blacklist.', ephemeral: true });
      }
      blacklistQueries.remove.run(user.id);

      await interaction.reply({
        embeds: [{
          title: '✅ Removido da Blacklist',
          color: 0x00ff00,
          fields: [
            { name: 'Usuário', value: `<@${user.id}>`, inline: true },
            { name: 'Removido por', value: `<@${interaction.user.id}>`, inline: true },
          ],
        }],
      });
    } else if (sub === 'list') {
      const list = blacklistQueries.getAll.all();
      if (list.length === 0) {
        return interaction.reply({ content: '✅ A blacklist está vazia.', ephemeral: true });
      }

      const entries = list.map((e, i) => `**${i + 1}.** <@${e.user_id}> — ${e.reason}`);
      await interaction.reply({
        embeds: [{
          title: '🚫 Blacklist',
          description: entries.join('\n'),
          color: 0xff0000,
          footer: { text: `Total: ${list.length} usuário(s)` },
        }],
      });
    }
  },
};
