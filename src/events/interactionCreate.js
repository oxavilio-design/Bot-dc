const { MessageFlags } = require('discord.js');
const { handleTicketButtons, handleTicketModals } = require('../utils/ticketSystem');
const { handleVerificationButtons, handleVerificationModals } = require('../utils/verificationSystem');

module.exports = {
  name: 'interactionCreate',
  async execute(interaction, client) {
    try {
      if (interaction.isCommand()) {
        const command = client.commands.get(interaction.commandName);
        if (!command) return;
        await command.execute(interaction, client);
      }
      else if (interaction.isButton()) {
        await handleTicketButtons(interaction);
        await handleVerificationButtons(interaction);
      }
      else if (interaction.isModalSubmit()) {
        await handleTicketModals(interaction);
        await handleVerificationModals(interaction);
      }
    } catch (error) {
      console.error('❌ Interaction error:', error);
      const reply = { content: 'An unexpected error occurred.', flags: MessageFlags.Ephemeral };
      if (interaction.replied || interaction.deferred) {
        await interaction.editReply(reply).catch(() => {});
      } else {
        await interaction.reply(reply).catch(() => {});
      }
    }
  }
};