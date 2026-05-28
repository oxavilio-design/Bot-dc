const { ActionRowBuilder, ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle, PermissionsBitField } = require('discord.js');
const { createEmbed } = require('./embedBuilder');
const { addTicketUser, removeTicketUser, hasOpenTicket, getTicketUserByChannelId } = require('./database');
const { sendLog } = require('./helpers');
const CONFIG = require('../config/constants');

async function handleTicketButtons(interaction) {
  if (interaction.customId === 'ticket_help') await showForm(interaction, 'HELP');
  else if (interaction.customId === 'ticket_orders') await showForm(interaction, 'ORDERS');
  else if (interaction.customId === 'ticket_partnership') await showForm(interaction, 'PARTNERSHIPS');
  else if (interaction.customId === 'close_ticket') await handleClose(interaction);
  else if (interaction.customId === 'accept_order') await handleAcceptOrder(interaction);
}

async function handleTicketModals(interaction) {
  if (interaction.customId.startsWith('ticket_form_')) {
    const type = interaction.customId.replace('ticket_form_', '');
    const formData = {};
    if (type === 'HELP') {
      formData.nick = interaction.fields.getTextInputValue('nick');
      formData.problem = interaction.fields.getTextInputValue('problem');
    } else if (type === 'ORDERS') {
      formData.nick = interaction.fields.getTextInputValue('nick');
      formData.product = interaction.fields.getTextInputValue('product');
      formData.payment = interaction.fields.getTextInputValue('payment');
    } else if (type === 'PARTNERSHIPS') {
      formData.nick = interaction.fields.getTextInputValue('nick');
      formData.idea = interaction.fields.getTextInputValue('idea');
      formData.contact = interaction.fields.getTextInputValue('contact');
    }
    await createTicket(interaction, type, formData);
  }
}

async function showForm(interaction, type) {
  const modal = new ModalBuilder()
    .setCustomId(`ticket_form_${type}`)
    .setTitle(type === 'HELP' ? 'Support Form' : type === 'ORDERS' ? 'Order Form' : 'Partnership Form');
  
  const nickInput = new TextInputBuilder().setCustomId('nick').setLabel('Your nickname').setStyle(TextInputStyle.Short).setRequired(true);
  if (type === 'HELP') {
    const problem = new TextInputBuilder().setCustomId('problem').setLabel('Describe your problem').setStyle(TextInputStyle.Paragraph).setRequired(true);
    modal.addComponents(new ActionRowBuilder().addComponents(nickInput), new ActionRowBuilder().addComponents(problem));
  } else if (type === 'ORDERS') {
    const product = new TextInputBuilder().setCustomId('product').setLabel('Product or service').setStyle(TextInputStyle.Short).setRequired(true);
    const payment = new TextInputBuilder().setCustomId('payment').setLabel('Payment method').setStyle(TextInputStyle.Short).setRequired(true);
    modal.addComponents(new ActionRowBuilder().addComponents(nickInput), new ActionRowBuilder().addComponents(product), new ActionRowBuilder().addComponents(payment));
  } else {
    const idea = new TextInputBuilder().setCustomId('idea').setLabel('Describe your proposal').setStyle(TextInputStyle.Paragraph).setRequired(true);
    const contact = new TextInputBuilder().setCustomId('contact').setLabel('Contact method').setStyle(TextInputStyle.Short).setRequired(true);
    modal.addComponents(new ActionRowBuilder().addComponents(nickInput), new ActionRowBuilder().addComponents(idea), new ActionRowBuilder().addComponents(contact));
  }
  await interaction.showModal(modal);
}

async function createTicket(interaction, type, formData) {
  await interaction.deferReply({ ephemeral: true });
  if (hasOpenTicket(interaction.user.id)) {
    return interaction.editReply({ content: 'You already have an open ticket!' });
  }
  let categoryId;
  switch (type) {
    case 'HELP': categoryId = CONFIG.CHANNELS.TICKET_CATEGORY_HELP; break;
    case 'ORDERS': categoryId = CONFIG.CHANNELS.TICKET_CATEGORY_ORDERS; break;
    case 'PARTNERSHIPS': categoryId = CONFIG.CHANNELS.TICKET_CATEGORY_PARTNERSHIPS; break;
    default: return;
  }
  const channel = await interaction.guild.channels.create({
    name: `${type.toLowerCase()}-${interaction.user.username}-${Date.now().toString().slice(-4)}`,
    parent: categoryId,
    permissionOverwrites: [
      { id: interaction.guild.id, deny: [PermissionsBitField.Flags.ViewChannel] },
      { id: interaction.user.id, allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ReadMessageHistory] },
      { id: CONFIG.ROLES.MODERATOR, allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ManageChannels] }
    ]
  });
  addTicketUser(interaction.user.id, channel.id);
  const embed = createEmbed({
    title: CONFIG.TICKET_SETTINGS[type].title,
    description: CONFIG.TICKET_SETTINGS[type].description,
    color: CONFIG.TICKET_SETTINGS[type].color
  });
  if (formData) {
    if (type === 'HELP') embed.addFields({ name: 'Nickname', value: formData.nick, inline: true }, { name: 'Issue', value: formData.problem });
    else if (type === 'ORDERS') embed.addFields({ name: 'Nickname', value: formData.nick, inline: true }, { name: 'Product', value: formData.product, inline: true }, { name: 'Payment', value: formData.payment, inline: true });
    else embed.addFields({ name: 'Nickname', value: formData.nick, inline: true }, { name: 'Proposal', value: formData.idea }, { name: 'Contact', value: formData.contact, inline: true });
  }
  const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('close_ticket').setLabel('Close Ticket').setStyle(ButtonStyle.Danger).setEmoji('🔒'));
  if (type === 'ORDERS') row.addComponents(new ButtonBuilder().setCustomId('accept_order').setLabel('Accept Order').setStyle(ButtonStyle.Success).setEmoji('✅'));
  await channel.send({ content: `${interaction.user} <@&${CONFIG.ROLES.MODERATOR}>`, embeds: [embed], components: [row] });
  const logEmbed = createEmbed({ title: `📬 New Ticket: ${type}`, description: `${interaction.user.tag} opened a ${type.toLowerCase()} ticket.`, fields: [{ name: 'Channel', value: `<#${channel.id}>`, inline: true }, { name: 'User', value: `${interaction.user.tag} (${interaction.user.id})`, inline: true }], color: '#808080' });
  await sendLog(interaction.guild, CONFIG.CHANNELS.TICKET_LOGS, logEmbed);
  await interaction.editReply({ content: `Ticket created: <#${channel.id}>` });
}

async function handleClose(interaction) {
  if (!interaction.channel.name.match(/^(help|orders|partnerships)-/)) {
    return interaction.reply({ content: 'Not a ticket channel.', ephemeral: true });
  }
  const isMod = interaction.member.roles.cache.has(CONFIG.ROLES.MODERATOR);
  const canView = interaction.channel.permissionsFor(interaction.user).has(PermissionsBitField.Flags.ViewChannel);
  if (!canView && !isMod) return interaction.reply({ content: 'No permission.', ephemeral: true });
  await interaction.deferReply({ ephemeral: true });
  const userId = getTicketUserByChannelId(interaction.channel.id);
  if (userId) removeTicketUser(userId);
  await interaction.editReply({ content: 'Ticket closed.' });
  await interaction.channel.delete().catch(() => {});
  const logEmbed = createEmbed({ title: '🔒 Ticket Closed', description: `Closed by ${interaction.user.tag}`, color: '#808080' });
  await sendLog(interaction.guild, CONFIG.CHANNELS.TICKET_LOGS, logEmbed);
}

async function handleAcceptOrder(interaction) {
  if (!interaction.channel.name.startsWith('orders-')) return interaction.reply({ content: 'Not an order channel.', ephemeral: true });
  if (!interaction.member.roles.cache.has(CONFIG.ROLES.MODERATOR)) return interaction.reply({ content: 'No permission.', ephemeral: true });
  await interaction.deferReply({ ephemeral: true });
  const userId = getTicketUserByChannelId(interaction.channel.id);
  if (!userId) return interaction.editReply({ content: 'Could not find ticket owner.' });
  const member = await interaction.guild.members.fetch(userId).catch(() => null);
  if (!member) return interaction.editReply({ content: 'User left server.' });
  await member.roles.add(CONFIG.ROLES.ORDER_APPROVAL).catch(() => {});
  await member.send('**Your order has been accepted!**\nThank you for your trust.').catch(() => {});
  await interaction.editReply({ content: 'Order accepted!' });
  const logEmbed = createEmbed({ title: '✅ Order Accepted', description: `${interaction.user.tag} accepted order from ${member.user.tag}`, color: '#808080' });
  await sendLog(interaction.guild, CONFIG.CHANNELS.TICKET_LOGS, logEmbed);
}

module.exports = { handleTicketButtons, handleTicketModals };