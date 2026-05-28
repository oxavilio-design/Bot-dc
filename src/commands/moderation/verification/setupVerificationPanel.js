const { SlashCommandBuilder, PermissionsBitField } = require('discord.js');
const { sendPanel } = require('../../utils/verificationSystem');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setup-verification-panel')
    .setDescription('Send the verification panel')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.Administrator),
  async execute(interaction) {
    await interaction.reply({ content: 'Something', flags: MessageFlags.Ephemeral });
    await sendPanel(interaction.guild);
    await interaction.editReply({ content: 'Verification panel sent!' });
  }
};