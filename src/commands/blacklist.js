const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { blacklistQueries } = require('../database');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('blacklist')
    .setDescription('Gerencia a blacklist de tickets')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
    .addSubcommand(sub =>
      sub
        .setName('add')
        .setDescription('Adiciona um usuário à blacklist')
        .addUserOption(opt =>
          opt.setName('usuario').setDescription('Usuário para bloquear').setRequired(true),
        )
        .addStringOption(opt =>
          opt.setName('motivo').setDescription('Motivo do bloqueio').setRequired(false),
        ),
    )
    .addSubcommand(sub =>
      sub
        .setName('remove')
        .setDescription('Remove um usuário da blacklist')
        .addUserOption(opt =>
          opt.setName('usuario').setDescription('Usuário para desbloquear').setRequired(true),
        ),
    )
    .addSubcommand(sub =>
      sub.setName('list').setDescription('Lista todos os usuários na blacklist'),
    ),

  async execute(interaction) {
    const subcommand = interaction.options.getSubcommand();

    if (subcommand === 'add') {
      const user = interaction.options.getUser('usuario');
      const reason = interaction.options.getString('motivo') || 'Sem motivo';

      blacklistQueries.add.run(user.id, reason, interaction.user.id);

      await interaction.reply({
        embeds: [{
          title: '🚫 Usuário Adicionado à Blacklist',
          color: 0xff0000,
          fields: [
            { name: 'Usuário', value: `<@${user.id}>`, inline: true },
            { name: 'Motivo', value: reason, inline: true },
            { name: 'Por', value: `<@${interaction.user.id}>`, inline: true },
          ],
        }],
      });
    } else if (subcommand === 'remove') {
      const user = interaction.options.getUser('usuario');

      const exists = blacklistQueries.check.get(user.id);
      if (!exists) {
        return interaction.reply({
          content: '❌ Este usuário não está na blacklist.',
          ephemeral: true,
        });
      }

      blacklistQueries.remove.run(user.id);

      await interaction.reply({
        embeds: [{
          title: '✅ Usuário Removido da Blacklist',
          color: 0x00ff00,
          fields: [
            { name: 'Usuário', value: `<@${user.id}>`, inline: true },
            { name: 'Removido por', value: `<@${interaction.user.id}>`, inline: true },
          ],
        }],
      });
    } else if (subcommand === 'list') {
      const list = blacklistQueries.getAll.all();

      if (list.length === 0) {
        return interaction.reply({
          content: '✅ A blacklist está vazia.',
          ephemeral: true,
        });
      }

      const entries = list.map(
        (entry, i) => `**${i + 1}.** <@${entry.user_id}> — ${entry.reason}`,
      );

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
