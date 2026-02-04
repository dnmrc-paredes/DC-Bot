import {
	Client,
	Events,
	GatewayIntentBits,
	MessageFlags,
	Partials
} from 'discord.js'
import { request } from 'undici'
import cron from 'node-cron'
import { createClient } from 'redis'

const secrets = await import('../config.json', { assert: { type: 'json' } })

const redisClient = createClient({
	url: `redis://${secrets.default.redis.host}:${secrets.default.redis.port}`
})
await redisClient.connect()

const client = new Client({
	intents: [
		GatewayIntentBits.Guilds,
		GatewayIntentBits.GuildMessages,
		GatewayIntentBits.MessageContent,
		GatewayIntentBits.GuildMembers
	],
	partials: [Partials.Channel]
})

cron.schedule('* * * * *', () => {
	console.log('Running a task every minute')
})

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
			const cachedQuote = await redisClient.get('qotd')

			if (cachedQuote) {
				return await interaction.reply({
					content: cachedQuote + ' (from cache)',
					flags: MessageFlags.Ephemeral
				})
			}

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
				flags: MessageFlags.Ephemeral
			})

			await redisClient.set('qotd', `${quote?.quote} - ${quote?.author}`, {
				expiration: {
					value: 24 * 60 * 60,
					type: 'EX'
				}
			})
		}

		if (interaction.commandName === 'schedmsg') {
			const msg = interaction.options.getString('message') ?? ''
			const timeDelay = interaction.options.getInteger('delay') ?? 0

			if (
				parseInt(timeDelay?.toFixed(0)) > 10 ||
				parseInt(timeDelay?.toFixed(0)) <= 0
			) {
				return await interaction.reply({
					content: 'Max delay is 10 mins.',
					flags: MessageFlags.Ephemeral
				})
			}

			console.log({ msg, timeDelay })

			await interaction.reply({
				content: 'Message scheduled!',
				flags: MessageFlags.Ephemeral
			})
		}
	} catch (error) {
		console.error('Error handling interaction:', error)
		await interaction.reply({
			content: `Something went wrong while executing that command.`,
			flags: MessageFlags.Ephemeral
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
