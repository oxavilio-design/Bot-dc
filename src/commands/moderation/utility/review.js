const { SlashCommandBuilder, MessageFlags } = require('discord.js');
const { createEmbed } = require('../../utils/embedBuilder');
const { sendLog } = require('../../utils/helpers');
const CONFIG = require('../../config/constants');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('review')
    .setDescription('Write a review')
    .addStringOption(opt => opt.setName('text').setDescription('Review content').setRequired(true)),
  async execute(interaction) {
    const member = interaction.member;
    if (!member.roles.cache.has(CONFIG.ROLES.STUDENT)) {
      return interaction.reply({ content: 'Only customers can leave reviews.', flags: MessageFlags.Ephemeral });
    }
    const text = interaction.options.getString('text');
    if (text.length < 10 || text.length > 1000) {
      return interaction.reply({ content: 'Review must be between 10 and 1000 characters.', flags: MessageFlags.Ephemeral });
    }
    const embed = createEmbed({
      title: '📝 New Review',
      description: text,
      fields: [
        { name: 'Author', value: `${interaction.user.tag} (${interaction.user.id})`, inline: true },
        { name: 'Channel', value: `<#${interaction.channelId}>`, inline: true }
      ],
      color: '#808080'
    });
    await sendLog(interaction.guild, CONFIG.CHANNELS.REVIEW, embed);
    await interaction.reply({ content: 'Thank you for your review!', flags: MessageFlags.Ephemeral });
  }
};