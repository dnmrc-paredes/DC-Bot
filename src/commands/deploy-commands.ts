// deploy-commands.js
import { REST, Routes, SlashCommandBuilder } from 'discord.js'
const data = await import('../../config.json', { assert: { type: 'json' } })

// Define your slash commands
const commands = [
	new SlashCommandBuilder()
		.setName('quote')
		.setDescription('Get a random inspirational quote')
].map((cmd) => cmd.toJSON())

// Set up REST client
const rest = new REST({ version: '10' }).setToken(data.default.token)

try {
	console.log('🚀 Registering slash commands...')

	await rest.put(
		Routes.applicationCommands(data.default.appId), // Fast registration for testing
		{ body: commands }
	)

	console.log('✅ Slash commands registered successfully!')
} catch (err) {
	console.error('❌ Failed to register slash commands:', err)
}
