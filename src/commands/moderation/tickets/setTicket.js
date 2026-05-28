const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionsBitField } = require('discord.js');
const { createEmbed, colors } = require('../../utils/embedBuilder');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('set-ticket')
    .setDescription('Set up ticket panel')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageChannels),
  async execute(interaction) {
    const embed = createEmbed({
      title: '🎫 Ticket System',
      description: 'Need help or have a matter to report to the administration?\nSelect the appropriate category below to open a ticket.',
      color: colors.primary,
      fields: [
        { name: '❓ Technical Support', value: 'Get help from our support team.', inline: true },
        { name: '📦 Orders', value: 'Place an order for services/products.', inline: true },
        { name: '🤝 Partnerships', value: 'Propose cooperation or partnership.', inline: true }
      ],
      footer: 'Support team will contact you shortly.'
    });
    
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('ticket_help').setLabel('Help').setStyle(ButtonStyle.Primary).setEmoji('❓'),
      new ButtonBuilder().setCustomId('ticket_orders').setLabel('Orders').setStyle(ButtonStyle.Success).setEmoji('📦'),
      new ButtonBuilder().setCustomId('ticket_partnership').setLabel('Partnership').setStyle(ButtonStyle.Secondary).setEmoji('🤝')
    );
    
    await interaction.reply({ embeds: [embed], components: [row] });
  }
};