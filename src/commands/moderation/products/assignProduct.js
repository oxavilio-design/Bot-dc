const { SlashCommandBuilder, PermissionsBitField } = require('discord.js');
const { createEmbed } = require('../../utils/embedBuilder');
const { getProductByCode, assignProductToUsers } = require('../../utils/database');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('assignproduct')
    .setDescription('Assign a product to users')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageMessages)
    .addStringOption(opt => opt.setName('product_code').setDescription('Product code').setRequired(true))
    .addStringOption(opt => opt.setName('users').setDescription('Mention users').setRequired(true)),
  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });
    const productCode = interaction.options.getString('product_code').trim().toUpperCase();
    const usersInput = interaction.options.getString('users');
    const product = getProductByCode(productCode);
    if (!product) return interaction.editReply({ content: `Product \`${productCode}\` not found.` });

    const mentions = usersInput.match(/<@!?(\d+)>/g);
    if (!mentions) return interaction.editReply({ content: 'Mention at least one user.' });
    const userIds = mentions.map(m => m.replace(/<@!?/, '').replace('>', ''));
    const valid = [];
    for (const id of userIds) {
      const member = await interaction.guild.members.fetch(id).catch(() => null);
      if (member) valid.push(id);
    }
    if (!valid.length) return interaction.editReply({ content: 'No valid users found.' });
    assignProductToUsers(productCode, valid);
    const embed = createEmbed({
      title: '📦 Product Assigned',
      description: `**${product.name}** (\`${productCode}\`) assigned to:`,
      fields: [{ name: 'Users', value: valid.map(id => `<@${id}>`).join('\n'), inline: false }, { name: 'Moderator', value: interaction.user.tag, inline: true }],
      color: '#808080'
    });
    await interaction.editReply({ embeds: [embed] });
  }
};