const { SlashCommandBuilder, PermissionsBitField } = require('discord.js');
const { createEmbed } = require('../../utils/embedBuilder');
const { addProductWithCode, getProductByCode } = require('../../utils/database');
const path = require('path');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('addproduct')
    .setDescription('Add a new product with custom code and script file')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageMessages)
    .addStringOption(opt => opt.setName('product_code').setDescription('Unique code').setRequired(true))
    .addStringOption(opt => opt.setName('name').setDescription('Product name').setRequired(true))
    .addStringOption(opt => opt.setName('price').setDescription('Price').setRequired(true))
    .addAttachmentOption(opt => opt.setName('file').setDescription('.lua or .txt file').setRequired(true))
    .addStringOption(opt => opt.setName('description').setDescription('Description')),
  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });
    const code = interaction.options.getString('product_code').trim().toUpperCase();
    const name = interaction.options.getString('name');
    const price = interaction.options.getString('price');
    const description = interaction.options.getString('description') || '';
    const attachment = interaction.options.getAttachment('file');

    if (!attachment) return interaction.editReply({ content: 'Attach a file.' });
    const ext = path.extname(attachment.name).toLowerCase();
    if (ext !== '.lua' && ext !== '.txt') return interaction.editReply({ content: 'Only .lua or .txt files allowed.' });

    let scriptContent = '';
    try {
      const resp = await fetch(attachment.url);
      if (!resp.ok) throw new Error();
      scriptContent = await resp.text();
    } catch {
      return interaction.editReply({ content: 'Failed to read file.' });
    }

    if (getProductByCode(code)) return interaction.editReply({ content: `Product code \`${code}\` already exists.` });
    try {
      addProductWithCode(code, name, price, description, scriptContent);
    } catch (err) {
      return interaction.editReply({ content: err.message });
    }

    const embed = createEmbed({
      title: '📦 Product Added',
      description: 'A new product has been added.',
      fields: [
        { name: 'Product Code', value: `\`${code}\``, inline: true },
        { name: 'Name', value: name, inline: true },
        { name: 'Price', value: price, inline: true },
        { name: 'Description', value: description || 'No description', inline: false },
        { name: 'Script Size', value: `${(scriptContent.length / 1024).toFixed(2)} KB`, inline: true }
      ],
      color: '#808080'
    });
    await interaction.editReply({ embeds: [embed] });
  }
};