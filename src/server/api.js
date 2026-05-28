const express = require('express');
const { findVerificationByRobloxUserId, getUserProducts, getProductByCode } = require('../utils/database');
const { sendLog } = require('../utils/helpers');
const { createEmbed } = require('../utils/embedBuilder');
const CONFIG = require('../config/constants');

let guild;

function startApiServer(guildInstance) {
  guild = guildInstance;
  const app = express();
  app.use(express.json());
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', 'Authorization, Content-Type');
    res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    if (req.method === 'OPTIONS') return res.sendStatus(200);
    next();
  });

  app.post('/api/createCode', (req, res) => {
    if (req.headers.authorization !== `Bearer ${CONFIG.API_KEY}`) return res.status(401).json({ error: 'Unauthorized' });
    const { userId, username } = req.body;
    if (!userId || !username) return res.status(400).json({ error: 'Missing userId or username' });
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    res.json({ status: 'new', code });
  });

  app.get('/api/checkVerification', (req, res) => {
    if (req.headers.authorization !== `Bearer ${CONFIG.API_KEY}`) return res.status(401).json({ error: 'Unauthorized' });
    const { userId } = req.query;
    if (!userId) return res.status(400).json({ error: 'Missing userId' });
    const verification = findVerificationByRobloxUserId(userId);
    res.json({ verified: !!verification, status: verification ? 'verified' : 'unverified' });
  });

  app.get('/api/checkLicense', async (req, res) => {
    if (req.headers.authorization !== `Bearer ${CONFIG.API_KEY}`) return res.status(401).json({ error: 'Unauthorized' });
    const { robloxUserId, productCode } = req.query;
    if (!robloxUserId || !productCode) return res.status(400).json({ error: 'Missing robloxUserId or productCode' });
    try {
      const verification = findVerificationByRobloxUserId(robloxUserId);
      if (!verification) return res.json({ access: false, error: 'Roblox user not verified' });
      const products = getUserProducts(verification.discordId);
      const product = products.find(p => p.code === productCode);
      if (!product) return res.json({ access: false, error: 'License not owned' });
      const productData = getProductByCode(productCode);
      const script = productData?.scriptContent || '';
      if (!script) return res.json({ access: false, error: 'Product script missing' });
      const embed = createEmbed({
        title: 'License Activated',
        description: `**${verification.robloxUsername}** (Roblox ID: ${robloxUserId}) activated **${productData.name}** (\`${productCode}\`).`,
        fields: [
          { name: 'Discord User', value: `<@${verification.discordId}> (${verification.discordId})`, inline: true },
          { name: 'Product Code', value: productCode, inline: true },
          { name: 'Product Name', value: productData.name, inline: true }
        ],
        color: '#2ecc71'
      });
      await sendLog(guild, CONFIG.CHANNELS.SHOP_LOGS, embed);
      res.json({ access: true, script });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  app.post('/api/logEvent', async (req, res) => {
    if (req.headers.authorization !== `Bearer ${CONFIG.API_KEY}`) return res.status(401).json({ error: 'Unauthorized' });
    const { embeds, channelId } = req.body;
    if (!embeds || !Array.isArray(embeds)) return res.status(400).json({ error: 'Missing embeds' });
    const targetChannel = guild.channels.cache.get(channelId || CONFIG.CHANNELS.SHOP_LOGS);
    if (!targetChannel?.isTextBased()) return res.status(500).json({ error: 'Channel not found' });
    for (const embedData of embeds) {
      await targetChannel.send({ embeds: [createEmbed(embedData)] }).catch(console.error);
    }
    res.json({ success: true });
  });

  const port = process.env.PORT || 20228;
  app.listen(port, () => console.log(`🌐 API server on port ${port}`));
}

module.exports = { startApiServer };