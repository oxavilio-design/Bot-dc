const { SlashCommandBuilder, PermissionsBitField } = require('discord.js');
const { createEmbed } = require('../../utils/embedBuilder');
const { getWarns } = require('../../utils/database');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('warnings')
    .setDescription('Show user warnings')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageMessages)
    .addUserOption(opt => opt.setName('user').setDescription('User').setRequired(true)),
  async execute(interaction) {
    await interaction.reply({ content: 'Something', flags: MessageFlags.Ephemeral });
    const user = interaction.options.getUser('user');
    const warns = getWarns(user.id);
    const embed = createEmbed({
      title: `⚠️ Warnings for ${user.tag}`,
      description: `**Total warnings:** ${warns.length}`,
      color: '#808080'
    });
    warns.forEach((w, i) => {
      embed.addFields({ name: `Warning #${i+1}`, value: `**Reason:** ${w.reason}\n**Moderator:** <@${w.moderator}>\n**Date:** ${new Date(w.timestamp).toLocaleString()}`, inline: false });
    });
    if (warns.length === 0) embed.setDescription('This user has no warnings.');
    await interaction.editReply({ embeds: [embed] });
  }
};