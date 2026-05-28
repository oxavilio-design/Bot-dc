const { SlashCommandBuilder, PermissionsBitField } = require('discord.js');
const { createEmbed } = require('../../utils/embedBuilder');
const { getWarnCount, removeLastWarn } = require('../../utils/database');
const { sendLog } = require('../../utils/helpers');
const CONFIG = require('../../config/constants');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('unwarn')
    .setDescription('Remove the last warning')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageMessages)
    .addUserOption(opt => opt.setName('user').setDescription('User').setRequired(true)),
  async execute(interaction) {
    await interaction.reply({ content: 'Something', flags: MessageFlags.Ephemeral });
    const user = interaction.options.getUser('user');
    const warnCount = getWarnCount(user.id);
    if (warnCount === 0) return interaction.editReply({ content: 'No warnings.' });

    const newCount = removeLastWarn(user.id);
    const roleOrder = [CONFIG.ROLES.WARN1, CONFIG.ROLES.WARN2, CONFIG.ROLES.WARN3];
    const member = await interaction.guild.members.fetch(user.id).catch(() => null);
    if (member) {
      await member.roles.remove(roleOrder).catch(() => {});
      if (newCount > 0) await member.roles.add(roleOrder.slice(0, newCount)).catch(() => {});
    }
    await user.send(`Your last warning has been removed.`).catch(() => {});
    await interaction.editReply({ content: `✅ Warning removed for ${user}.` });

    const embed = createEmbed({
      title: '✅ Warning Removed',
      description: `A warning has been removed from ${user}.`,
      fields: [
        { name: 'User', value: `${user.tag} (${user.id})`, inline: true },
        { name: 'Moderator', value: interaction.user.tag, inline: true },
        { name: 'Remaining Warnings', value: newCount.toString(), inline: true }
      ],
      color: '#808080'
    });
    await sendLog(interaction.guild, CONFIG.CHANNELS.WARN, embed);
  }
};