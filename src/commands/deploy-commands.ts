// deploy-commands.js
import { REST, Routes, SlashCommandBuilder } from 'discord.js'
const data = await import('../../config.json', { assert: { type: 'json' } })

// Define your slash commands
const commands = [
	new SlashCommandBuilder()
		.setName('quote')
		.setDescription('Get a random inspirational quote'),
	// new SlashCommandBuilder()
	// 	.setName('schedmsg')
	// 	.setDescription('Schedule a message')
	new SlashCommandBuilder()
		.setName('schedmsg')
		.setDescription('Schedule a message')
		.addStringOption((option) =>
			option
				.setName('message')
				.setDescription('Your message to schedule.')
				.setRequired(true)
		)
		.addIntegerOption((option) =>
			option
				.setName('delay')
				.setDescription('Delay in mins (max of 10 mins).')
				.setRequired(true)
		)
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
