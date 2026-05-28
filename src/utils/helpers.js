const schedule = require('node-schedule');
const { createEmbed } = require('./embedBuilder');
const { loadTempBans, removeTempBan } = require('./database');
const CONFIG = require('../config/constants');

async function sendLog(guild, channelId, embed) {
  const ch = guild.channels.cache.get(channelId);
  if (ch?.isTextBased()) await ch.send({ embeds: [embed] }).catch(() => {});
}

function scheduleUnban(guild, userId, unbanDate) {
  schedule.scheduleJob(unbanDate, async () => {
    try {
      await guild.bans.remove(userId, 'Automatic unban');
      removeTempBan(userId);
      const embed = createEmbed({
        title: 'Auto Unban',
        description: `<@${userId}> has been automatically unbanned.`,
        color: '#808080'
      });
      await sendLog(guild, CONFIG.CHANNELS.BAN, embed);
    } catch {}
  });
}

async function scheduleAllTempBans(guild) {
  const tempBans = loadTempBans();
  const now = new Date();
  for (const [userId, data] of Object.entries(tempBans)) {
    const unbanDate = new Date(data.unbanDate);
    if (unbanDate > now) scheduleUnban(guild, userId, unbanDate);
    else {
      await guild.bans.remove(userId).catch(() => {});
      removeTempBan(userId);
    }
  }
}

module.exports = { sendLog, scheduleUnban, scheduleAllTempBans };