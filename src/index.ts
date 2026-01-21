import { Client, Events, GatewayIntentBits, Partials } from 'discord.js'
import { request } from 'undici'

const client = new Client({
	intents: [
		GatewayIntentBits.Guilds,
		GatewayIntentBits.GuildMessages,
		GatewayIntentBits.MessageContent,
		GatewayIntentBits.GuildMembers
	],
	partials: [Partials.Channel]
})

const secrets = await import('../config.json', { assert: { type: 'json' } })

client.once(Events.ClientReady, (readyClient) => {
	console.log(`Ready! Logged in as ${readyClient.user.tag}`)
	readyClient.user.setActivity('Moderating the chat')
})

const blacklist = secrets.default.bannedWords // Add your banned words in config.json

// const timeoutDuration = 10 * 60 * 1000 // 10 minutes in milliseconds
const timeoutDuration = 10000

client.on('interactionCreate', async (interaction) => {
	if (!interaction.isChatInputCommand()) return

	try {
		if (interaction.commandName === 'quote') {
			const response = await request(
				'https://api.api-ninjas.com/v2/quoteoftheday',
				{
					method: 'GET',
					headers: {
						'X-Api-Key': secrets.default.quoteApiToken
					}
				}
			)
			const data = (await response.body.json()) as {
				quote: string
				author: string
			}[]
			const quote = data[0]
			await interaction.reply({
				content: `${quote?.quote} - ${quote?.author}`,
				flags: 'Ephemeral'
			})
		}
	} catch (error) {
		console.error('Error handling interaction:', error)
		await interaction.reply({
			content: `No quotes for you today!`
		})
	}
})

client.on('messageCreate', async (message) => {
	console.log(`Message received: ${message.content}`)

	if (message.author.bot) return

	const content = message.content.toLowerCase()
	const found = blacklist.find((word) => content.includes(word))
	if (!found) return

	try {
		// Delete the message
		await message.delete()

		// Timeout the user
		const member = await message?.guild?.members.fetch(message.author.id)

		if (!member) return null

		if (!member.moderatable) {
			return message.channel.send(
				`⚠️ Hindi kita kayang saktan boi bespren kita boi: <@${member.id}>`
			)
		}

		await member.timeout(timeoutDuration, `Used banned word: ${found}`)

		await message.channel.send(
			`🚫 <@${member.id}> timeout ka muna taong bastos`
		)
	} catch (err) {
		console.error('Failed to timeout user:', err)
		message.channel.send(`❌ Error trying to timeout <@${message.author.id}>.`)
	}
})

client.login(secrets.default.token)
