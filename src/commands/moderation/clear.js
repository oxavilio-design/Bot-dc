const { SlashCommandBuilder, PermissionsBitField } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('clear')
    .setDescription('Delete messages')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageMessages)
    .addIntegerOption(opt => opt.setName('amount').setDescription('1-100').setRequired(true).setMinValue(1).setMaxValue(100)),
  async execute(interaction) {
    await interaction.reply({ content: 'Something', flags: MessageFlags.Ephemeral });
    const amount = interaction.options.getInteger('amount');
    try {
      const deleted = await interaction.channel.bulkDelete(amount, true);
      await interaction.editReply({ content: `🗑️ Deleted ${deleted.size} messages.` });
    } catch {
      await interaction.editReply({ content: '❌ Cannot delete messages older than 14 days.' });
    }
  }
};