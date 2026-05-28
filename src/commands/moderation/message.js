const { SlashCommandBuilder, PermissionsBitField, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('message')
    .setDescription('Send DM to user')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageMessages)
    .addUserOption(opt => opt.setName('user').setDescription('Recipient').setRequired(true))
    .addStringOption(opt => opt.setName('content').setDescription('Message').setRequired(true)),
  async execute(interaction) {
    await interaction.reply({ content: 'Something', flags: MessageFlags.Ephemeral });
    const user = interaction.options.getUser('user');
    const content = interaction.options.getString('content');
    try {
      await user.send({
        embeds: [new EmbedBuilder()
          .setTitle('📨 Message from Administration')
          .setDescription(content)
          .addFields({ name: 'From', value: interaction.user.tag, inline: true }, { name: 'Server', value: interaction.guild.name, inline: true })
          .setColor('#808080')
          .setTimestamp()]
      });
      await interaction.editReply({ content: `✅ Message sent to ${user.tag}.` });
    } catch {
      await interaction.editReply({ content: `❌ Failed to send message.` });
    }
  }
};