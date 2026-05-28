const { SlashCommandBuilder } = require('discord.js');
const { createEmbed } = require('../../utils/embedBuilder');
const { findVerificationByRobloxUsername } = require('../../utils/database');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('who-is-roblox')
    .setDescription('Find connected Discord account by Roblox username')
    .addStringOption(opt => opt.setName('username').setDescription('Roblox username').setRequired(true)),
  async execute(interaction) {
    const robloxUsername = interaction.options.getString('username');
    const verification = findVerificationByRobloxUsername(robloxUsername);
    if (!verification) {
      return interaction.reply({ content: `No verified Discord account found for Roblox user "${robloxUsername}".`,content: 'Something', flags: MessageFlags.Ephemeral });
    }
    const embed = createEmbed({
      title: '🔍 Roblox → Discord Link',
      description: `Roblox user **${verification.robloxUsername}** is linked to a Discord account.`,
      fields: [
        { name: 'Discord Tag', value: verification.discordTag || 'Unknown', inline: true },
        { name: 'Discord ID', value: verification.discordId || 'Unknown', inline: true },
        { name: 'Verification Date', value: new Date(verification.verifiedAt).toLocaleString(), inline: true },
        { name: 'Roblox User ID', value: verification.robloxUserId?.toString() || 'Unknown', inline: true }
      ],
      color: '#5865F2'
    });
    await interaction.reply({ embeds: [embed] });
  }
};