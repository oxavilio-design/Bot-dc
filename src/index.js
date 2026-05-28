const { Client, GatewayIntentBits, Partials } = require('discord.js');
require('dotenv').config();
const commandHandler = require('./core/commandHandler');
const eventHandler = require('./core/eventHandler');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.DirectMessages,
  ],
  partials: [Partials.Message, Partials.Channel, Partials.GuildMember],
});

client.commands = new Map();

eventHandler.loadEvents(client);  // ładuje eventy, w tym ready.js

client.login(process.env.TOKEN).catch(console.error);