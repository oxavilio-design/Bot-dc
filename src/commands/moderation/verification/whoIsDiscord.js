const { SlashCommandBuilder } = require('discord.js');
const { createEmbed } = require('../../utils/embedBuilder');
const { findVerificationByDiscordId } = require('../../utils/database');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('who-is-discord')
    .setDescription('Find connected Roblox account by Discord user')
    .addUserOption(opt => opt.setName('user').setDescription('Discord user').setRequired(true)),
  async execute(interaction) {
    const user = interaction.options.getUser('user');
    const verification = findVerificationByDiscordId(user.id);
    if (!verification) {
      return interaction.reply({ content: `No verified Roblox account found for ${user.tag}.`,content: 'Something', flags: MessageFlags.Ephemeral });
    }
    const embed = createEmbed({
      title: '🔍 Discord → Roblox Link',
      description: `Discord user **${user.tag}** is linked to a Roblox account.`,
      fields: [
        { name: 'Roblox Username', value: verification.robloxUsername || 'Unknown', inline: true },
        { name: 'Roblox User ID', value: verification.robloxUserId?.toString() || 'Unknown', inline: true },
        { name: 'Verification Date', value: new Date(verification.verifiedAt).toLocaleString(), inline: true },
        { name: 'Discord ID', value: user.id, inline: true }
      ],
      color: '#5865F2'
    });
    await interaction.reply({ embeds: [embed] });
  }
};