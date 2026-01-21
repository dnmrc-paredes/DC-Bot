# Discord Bot

## How to run the bot on Dev

1. Make sure you have Node.js installed on your machine.
2. Clone the repository to your local machine.
3. Navigate to the project directory.
4. Install the dependencies by running:

   ```
   pnpm install
   ```

5. Create a `config.json` file in the root directory and add your bot token and banned words:

   ```json
   {
    "token": "token",
    "appId": "appId",
    "serverId": "serverId",
    "quoteApiToken": "token",
    "bannedWords": ["badword1", "badword2", "badword3"]
   }
   ```

6. Start the bot by running:

   ```pnpm start

   ```

7. Your bot should now be running and connected to your Discord server.

## Features

- Moderation: Automatically times out users who use banned words.
- Activity Status: Sets the bot's activity status to "Moderating the chat".
- Easy Configuration: Banned words can be easily added to the `config.json` file.
- Added 'Quote of the day' slash command to get a random quote from an external API.
