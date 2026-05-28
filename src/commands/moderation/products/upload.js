const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const CONFIG = require('../../config/constants');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('upload')
    .setDescription('Upload a file with product details')
    .setDefaultMemberPermissions(0)
    .addAttachmentOption(opt => opt.setName('file').setDescription('File').setRequired(true))
    .addStringOption(opt => opt.setName('message').setDescription('Message').setRequired(true))
    .addStringOption(opt => opt.setName('release_type').setDescription('Type').setRequired(true).addChoices({ name: 'Sell-off', value: 'Sell-off' }, { name: 'Update', value: 'Update' }, { name: 'Regular', value: 'Regular' }))
    .addStringOption(opt => opt.setName('product_name').setDescription('Product name').setRequired(true))
    .addStringOption(opt => opt.setName('price').setDescription('Price').setRequired(true))
    .addStringOption(opt => opt.setName('features').setDescription('Features').setRequired(true)),
  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });
    if (!interaction.member.roles.cache.has(CONFIG.UPLOAD.ALLOWED_ROLE)) {
      return interaction.editReply({ content: 'No permission.' });
    }
    if (interaction.channelId !== CONFIG.UPLOAD.ALLOWED_CHANNEL) {
      return interaction.editReply({ content: `Use <#${CONFIG.UPLOAD.ALLOWED_CHANNEL}>.` });
    }
    const file = interaction.options.getAttachment('file');
    const message = interaction.options.getString('message');
    const releaseType = interaction.options.getString('release_type');
    const productName = interaction.options.getString('product_name');
    const price = interaction.options.getString('price');
    const features = interaction.options.getString('features');

    const embed = new EmbedBuilder()
      .setTitle('📤 New Upload')
      .setColor('#808080')
      .setAuthor({ name: interaction.user.tag, iconURL: interaction.user.displayAvatarURL() })
      .addFields(
        { name: 'Message', value: message, inline: false },
        { name: 'Release Type', value: releaseType, inline: true },
        { name: 'Product Name', value: productName, inline: true },
        { name: 'Price', value: price, inline: true },
        { name: 'Features', value: features, inline: false },
        { name: 'Attachment', value: `[${file.name}](${file.url})`, inline: false }
      )
      .setTimestamp();
    if (file.contentType?.startsWith('image/')) embed.setImage(file.url);
    const logChannel = interaction.guild.channels.cache.get(CONFIG.UPLOAD.LOG_CHANNEL);
    if (logChannel?.isTextBased()) await logChannel.send({ content: `📤 New upload from ${interaction.user}:`, embeds: [embed] });
    await interaction.editReply({ content: 'File uploaded successfully!' });
  }
};