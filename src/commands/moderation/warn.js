const { SlashCommandBuilder, PermissionsBitField } = require('discord.js');
const { createEmbed } = require('../../utils/embedBuilder');
const { addWarn, getWarnCount } = require('../../utils/database');
const { sendLog } = require('../../utils/helpers');
const CONFIG = require('../../config/constants');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('warn')
    .setDescription('Add a warning to a user')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageMessages)
    .addUserOption(opt => opt.setName('user').setDescription('User').setRequired(true))
    .addStringOption(opt => opt.setName('reason').setDescription('Reason')),
  async execute(interaction) {
    await interaction.reply({ content: 'Something', flags: MessageFlags.Ephemeral });
    const user = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason') || 'No reason';
    const member = await interaction.guild.members.fetch(user.id).catch(() => null);
    if (!member) return interaction.editReply({ content: 'User not in server.' });

    const warnCount = addWarn(user.id, interaction.user.id, reason);
    const roleOrder = [CONFIG.ROLES.WARN1, CONFIG.ROLES.WARN2, CONFIG.ROLES.WARN3];
    await member.roles.add(roleOrder[warnCount - 1]).catch(() => {});

    if (warnCount >= 3) {
      const unbanDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
      await interaction.guild.bans.create(user.id, { reason: `3 warnings: ${reason}` }).catch(() => {});
      const { addTempBan, scheduleUnban } = require('../../utils/database');
      const { scheduleUnban: scheduleUnbanHelper } = require('../../utils/helpers');
      addTempBan(user.id, interaction.user.id, `3 warnings: ${reason}`, 14, unbanDate);
      scheduleUnbanHelper(interaction.guild, user.id, unbanDate);
      await interaction.editReply({ content: `${user} received 3 warnings and was banned for 14 days.` });
    } else {
      await user.send(`You have received a warning (${warnCount}/3): ${reason}`).catch(() => {});
      await interaction.editReply({ content: `⚠️ ${user} received a warning (${warnCount}/3).` });
    }

    const embed = createEmbed({
      title: `⚠️ Warning ${warnCount}/3`,
      description: `${user} has received a warning.`,
      fields: [
        { name: 'User', value: `${user.tag} (${user.id})`, inline: true },
        { name: 'Moderator', value: interaction.user.tag, inline: true },
        { name: 'Reason', value: reason, inline: false }
      ],
      color: '#808080'
    });
    await sendLog(interaction.guild, CONFIG.CHANNELS.WARN, embed);
  }
};