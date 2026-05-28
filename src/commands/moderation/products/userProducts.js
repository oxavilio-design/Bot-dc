const { SlashCommandBuilder } = require('discord.js');
const { createEmbed } = require('../../utils/embedBuilder');
const { getUserProducts } = require('../../utils/database');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('userproducts')
    .setDescription('Show products owned by a user')
    .addUserOption(opt => opt.setName('user').setDescription('User').setRequired(true)),
  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });
    const user = interaction.options.getUser('user');
    const products = getUserProducts(user.id);
    const embed = createEmbed({
      title: `📦 Products owned by ${user.tag}`,
      description: `**Total products:** ${products.length}`,
      color: '#808080'
    });
    products.forEach(p => {
      embed.addFields({ name: `${p.name} (${p.code})`, value: `**Price:** ${p.price}\n**Description:** ${p.description || 'None'}`, inline: false });
    });
    if (!products.length) embed.setDescription('This user has no products.');
    await interaction.editReply({ embeds: [embed] });
  }
};