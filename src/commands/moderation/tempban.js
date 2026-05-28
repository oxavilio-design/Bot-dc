const { SlashCommandBuilder, PermissionsBitField } = require('discord.js');
const { createEmbed } = require('../../utils/embedBuilder');
const { addTempBan } = require('../../utils/database');
const { sendLog, scheduleUnban } = require('../../utils/helpers');
const CONFIG = require('../../config/constants');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('tempban')
    .setDescription('Temporary ban')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.BanMembers)
    .addUserOption(opt => opt.setName('user').setDescription('User').setRequired(true))
    .addIntegerOption(opt => opt.setName('days').setDescription('Days').setMinValue(1).setMaxValue(30))
    .addStringOption(opt => opt.setName('reason').setDescription('Reason')),
  async execute(interaction) {
    await interaction.reply({ content: 'Something', flags: MessageFlags.Ephemeral });
    const user = interaction.options.getUser('user');
    const days = interaction.options.getInteger('days') || 14;
    const reason = interaction.options.getString('reason') || 'No reason';
    const unbanDate = new Date(Date.now() + days * 24 * 60 * 60 * 1000);

    await user.send(`You have been banned for ${days} days: ${reason}\nUnban: ${unbanDate.toLocaleString()}`).catch(() => {});
    try {
      await interaction.guild.bans.create(user.id, { reason: `Temp ban: ${reason}` });
      addTempBan(user.id, interaction.user.id, reason, days, unbanDate);
      scheduleUnban(interaction.guild, user.id, unbanDate);
      await interaction.editReply({ content: `✅ ${user} banned for ${days} days.` });
    } catch {
      return interaction.editReply({ content: '❌ Failed to ban user.' });
    }

    const embed = createEmbed({
      title: `⏳ Temp Ban (${days} days)`,
      description: `${user} temporarily banned.`,
      fields: [
        { name: 'User', value: `${user.tag} (${user.id})`, inline: true },
        { name: 'Moderator', value: interaction.user.tag, inline: true },
        { name: 'Duration', value: `${days} days`, inline: true },
        { name: 'Unban Date', value: unbanDate.toLocaleString(), inline: true },
        { name: 'Reason', value: reason, inline: false }
      ],
      color: '#808080'
    });
    await sendLog(interaction.guild, CONFIG.CHANNELS.BAN, embed);
  }
};