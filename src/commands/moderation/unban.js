const { SlashCommandBuilder, PermissionsBitField } = require('discord.js');
const { createEmbed } = require('../../utils/embedBuilder');
const { removeBan, removeTempBan } = require('../../utils/database');
const { sendLog } = require('../../utils/helpers');
const CONFIG = require('../../config/constants');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('unban')
    .setDescription('Unban a user')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.BanMembers)
    .addStringOption(opt => opt.setName('user_id').setDescription('User ID').setRequired(true))
    .addStringOption(opt => opt.setName('reason').setDescription('Reason')),
  async execute(interaction) {
    await interaction.reply({ content: 'Something', flags: MessageFlags.Ephemeral });
    let userId = interaction.options.getString('user_id');
    const reason = interaction.options.getString('reason') || 'No reason';
    const match = userId.match(/\d+/);
    if (!match) return interaction.editReply({ content: 'Invalid user ID.' });
    userId = match[0];

    try {
      await interaction.guild.bans.remove(userId, reason);
      removeBan(userId);
      removeTempBan(userId);
      await interaction.editReply({ content: `✅ <@${userId}> unbanned.` });
    } catch {
      return interaction.editReply({ content: '❌ User not banned or an error occurred.' });
    }

    const embed = createEmbed({
      title: '🔓 Unban',
      description: `<@${userId}> has been unbanned.`,
      fields: [
        { name: 'User ID', value: userId, inline: true },
        { name: 'Moderator', value: interaction.user.tag, inline: true },
        { name: 'Reason', value: reason, inline: false }
      ],
      color: '#808080'
    });
    await sendLog(interaction.guild, CONFIG.CHANNELS.BAN, embed);
  }
};