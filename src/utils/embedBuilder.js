const { EmbedBuilder } = require('discord.js');

const colors = {
  primary: '#5865F2',
  success: '#57F287',
  danger: '#ED4245',
  warning: '#FEE75C',
  info: '#808080',
  ticket: '#2B2D31'
};

function createEmbed({ title, description, color = colors.info, fields = [], footer = null, timestamp = true, author = null }) {
  const embed = new EmbedBuilder()
    .setTitle(title)
    .setDescription(description)
    .setColor(color);
  
  if (fields.length) embed.addFields(fields);
  if (footer) embed.setFooter({ text: footer });
  if (timestamp) embed.setTimestamp();
  if (author) embed.setAuthor(author);
  
  return embed;
}

function successEmbed(message, title = '✓ Success') {
  return createEmbed({ title, description: message, color: colors.success });
}

function errorEmbed(message, title = '✗ Error') {
  return createEmbed({ title, description: message, color: colors.danger });
}

function warnEmbed(message, title = '⚠ Warning') {
  return createEmbed({ title, description: message, color: colors.warning });
}

function infoEmbed(message, title = 'ℹ Info') {
  return createEmbed({ title, description: message, color: colors.info });
}

module.exports = { createEmbed, successEmbed, errorEmbed, warnEmbed, infoEmbed, colors };