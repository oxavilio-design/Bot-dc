const { SlashCommandBuilder, PermissionsBitField } = require('discord.js');
const { createEmbed } = require('../../utils/embedBuilder');
const { addBan } = require('../../utils/database');
const { sendLog } = require('../../utils/helpers');
const CONFIG = require('../../config/constants');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Ban a user')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.BanMembers)
    .addUserOption(opt => opt.setName('user').setDescription('User').setRequired(true))
    .addStringOption(opt => opt.setName('reason').setDescription('Reason')),
  async execute(interaction) {
    await interaction.reply({ content: 'Something', flags: MessageFlags.Ephemeral });
    const user = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason') || 'No reason';

    await user.send(`You have been banned from the server: ${reason}`).catch(() => {});
    try {
      await interaction.guild.bans.create(user.id, { reason });
      addBan(user.id, interaction.user.id, reason);
      await interaction.editReply({ content: `✅ ${user} has been banned.` });
    } catch {
      return interaction.editReply({ content: '❌ Failed to ban user. Check permissions.' });
    }

    const embed = createEmbed({
      title: '🔨 Ban',
      description: `${user} has been banned.`,
      fields: [
        { name: 'User', value: `${user.tag} (${user.id})`, inline: true },
        { name: 'Moderator', value: interaction.user.tag, inline: true },
        { name: 'Reason', value: reason, inline: false }
      ],
      color: '#808080'
    });
    await sendLog(interaction.guild, CONFIG.CHANNELS.BAN, embed);
  }
};