const { ActionRowBuilder, ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle } = require('discord.js');
const { createEmbed } = require('./embedBuilder');
const { addPendingVerification, getPendingVerification, removePendingVerification, findVerificationByDiscordId, findVerificationByRobloxUserId, loadVerifications, saveVerifications } = require('./database');
const { sendLog } = require('./helpers');
const CONFIG = require('../config/constants');

async function sendPanel(guild) {
  const channel = guild.channels.cache.get(CONFIG.CHANNELS.VERIFICATION_CHANNEL);
  if (!channel) return;
  const embed = createEmbed({
    title: '🔐 Roblox Verification',
    description: 'Click the button below to start verification.\nYou will need to provide your Roblox profile URL and set a code in your profile description.',
    color: '#5865F2'
  });
  const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('verify_start').setLabel('Verify').setStyle(ButtonStyle.Success).setEmoji('✅'));
  await channel.send({ embeds: [embed], components: [row] });
}

async function handleVerificationButtons(interaction) {
  if (interaction.customId === 'verify_start') await startVerification(interaction);
  else if (interaction.customId === 'verify_check') await checkVerification(interaction);
}

async function handleVerificationModals(interaction) {
  if (interaction.customId === 'verify_modal') await submitUrl(interaction);
}

async function startVerification(interaction) {
  if (findVerificationByDiscordId(interaction.user.id)) {
    return interaction.reply({ content: 'You are already verified!', ephemeral: true });
  }
  const modal = new ModalBuilder().setCustomId('verify_modal').setTitle('Roblox Verification');
  const urlInput = new TextInputBuilder().setCustomId('roblox_url').setLabel('Roblox profile URL').setStyle(TextInputStyle.Short).setPlaceholder('https://www.roblox.com/users/123456/profile').setRequired(true);
  modal.addComponents(new ActionRowBuilder().addComponents(urlInput));
  await interaction.showModal(modal);
}

async function submitUrl(interaction) {
  const url = interaction.fields.getTextInputValue('roblox_url');
  const match = url.match(/roblox\.com\/users\/(\d+)/i);
  if (!match) {
    return interaction.reply({ content: 'Invalid Roblox profile URL.', ephemeral: true });
  }
  const robloxUserId = match[1];
  if (findVerificationByRobloxUserId(robloxUserId)) {
    return interaction.reply({ content: 'This Roblox account is already verified.', ephemeral: true });
  }
  const word = Math.random().toString(36).substring(2, 8).toUpperCase();
  addPendingVerification(interaction.user.id, url, word);
  const embed = createEmbed({
    title: '🔐 Verification Step 2',
    description: `Set your Roblox profile description exactly to:\n\`\`\`${word}\`\`\`\nThen click **Check Verification**.`,
    color: '#5865F2'
  });
  const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('verify_check').setLabel('Check Verification').setStyle(ButtonStyle.Primary));
  await interaction.reply({ embeds: [embed], components: [row], ephemeral: true });
}

async function checkVerification(interaction) {
  await interaction.deferReply({ ephemeral: true });
  const pending = getPendingVerification(interaction.user.id);
  if (!pending) {
    return interaction.editReply({ content: 'No pending verification. Start over.' });
  }
  const match = pending.robloxUrl.match(/roblox\.com\/users\/(\d+)/i);
  if (!match) {
    removePendingVerification(interaction.user.id);
    return interaction.editReply({ content: 'Invalid URL stored. Start over.' });
  }
  const robloxUserId = match[1];
  try {
    const resp = await fetch(`https://users.roblox.com/v1/users/${robloxUserId}`);
    if (!resp.ok) throw new Error();
    const data = await resp.json();
    const desc = data.description || '';
    if (desc.includes(pending.word)) {
      const verifications = loadVerifications();
      const code = Math.random().toString(36).substring(2, 10).toUpperCase();
      verifications[code] = {
        robloxUserId: robloxUserId,
        robloxUsername: data.name,
        discordId: interaction.user.id,
        discordTag: interaction.user.tag,
        verifiedAt: new Date().toISOString()
      };
      saveVerifications(verifications);
      await interaction.member.roles.add(CONFIG.ROLES.VERIFIED);
      await interaction.member.roles.remove(CONFIG.ROLES.UNVERIFIED);
      removePendingVerification(interaction.user.id);
      const logEmbed = createEmbed({
        title: '✅ Verification Success',
        description: `${interaction.user.tag} verified Roblox account.`,
        fields: [
          { name: 'Roblox Username', value: data.name, inline: true },
          { name: 'Roblox ID', value: robloxUserId, inline: true },
          { name: 'Discord', value: `${interaction.user.tag} (${interaction.user.id})`, inline: true }
        ],
        color: '#57F287'
      });
      await sendLog(interaction.guild, CONFIG.CHANNELS.VERIFICATION_LOGS, logEmbed);
      await interaction.editReply({ content: '✅ Verification successful! You now have the Verified role.' });
    } else {
      await interaction.editReply({ content: `The word "${pending.word}" not found in your Roblox description. Set it exactly and try again.` });
    }
  } catch {
    await interaction.editReply({ content: 'Failed to fetch Roblox profile. Try again later.' });
  }
}

module.exports = { sendPanel, handleVerificationButtons, handleVerificationModals };