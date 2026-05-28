const { startApiServer } = require('../server/api');
const { scheduleAllTempBans } = require('../utils/helpers');
const commandHandler = require('../core/commandHandler');

module.exports = {
  name: 'clientReady',  // nazwa zgodna z nową wersją discord.js (v14)
  once: true,
  async execute(client) {
    console.log(`🚀 Logged in as ${client.user.tag}`);
    const guild = client.guilds.cache.first();
    if (!guild) return console.error('No guild found');

    // Rejestracja komend po zalogowaniu
    await commandHandler.registerCommands(client);

    await scheduleAllTempBans(guild);
    startApiServer(guild, client);
  }
};