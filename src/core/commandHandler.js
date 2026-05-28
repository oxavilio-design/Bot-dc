const { REST, Routes } = require('discord.js');
const fs = require('fs');
const path = require('path');

async function registerCommands(client) {
  if (!client.user) throw new Error('Client not ready');
  const commands = [];
  const foldersPath = path.join(__dirname, '../commands');
  const commandFolders = fs.readdirSync(foldersPath);

  for (const folder of commandFolders) {
    const files = fs.readdirSync(path.join(foldersPath, folder)).filter(file => file.endsWith('.js'));
    for (const file of files) {
      const command = require(`../commands/${folder}/${file}`);
      if (command.data && command.execute) {
        commands.push(command.data.toJSON());
        client.commands.set(command.data.name, command);
      }
    }
  }

  const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);
  try {
    await rest.put(Routes.applicationCommands(client.user.id), { body: commands });
    console.log('✅ Slash commands registered');
  } catch (error) {
    console.error('❌ Command registration error:', error);
  }
}

module.exports = { registerCommands };