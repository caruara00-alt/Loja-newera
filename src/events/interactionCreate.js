const { Events } = require('discord.js');

module.exports = {
  name: Events.InteractionCreate,
  async execute(interaction) {
    if (interaction.isChatInputCommand()) {
      const command = interaction.client.commands.get(interaction.commandName);
      if (!command) return;

      try {
        await command.execute(interaction);
      } catch (error) {
        console.error(`Erro no comando ${interaction.commandName}:`, error);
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
    } else if (interaction.isButton()) {
      const handler = require(`./buttons/${interaction.customId.split('_')[0]}`);
      if (handler) {
        await handler.execute(interaction);
      }
    }
  },
};
