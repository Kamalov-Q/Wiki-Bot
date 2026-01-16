import { Update, Ctx, Start, Help, On, Command, InjectBot } from 'nestjs-telegraf';
import { Telegraf } from 'telegraf';
import { Context } from 'telegraf';
import { WikipediaService } from '../wikipedia/wikipedia.service';

@Update()
export class TelegramUpdate {
    constructor(
        @InjectBot() private bot: Telegraf,
        private wikipediaService: WikipediaService,
    ) { }

    @Start()
    async start(@Ctx() ctx: Context) {
        await ctx.reply(
            '👋 Welcome to Wikipedia Search Bot! 🔍\n\n' +
            'Send me any topic and I\'ll search Wikipedia for you.\n\n' +
            '📝 Commands:\n' +
            '/start - Start the bot\n' +
            '/help - Show help message\n' +
            '/history - Show your search history\n' +
            '/clear - Clear your search history'
        );
    }

    @Help()
    async help(@Ctx() ctx: Context) {
        await ctx.reply(
            '🔍 How to use this bot:\n\n' +
            'Just send me any text and I\'ll search Wikipedia for related articles!\n\n' +
            '💡 Example: Send "Albert Einstein" to get Wikipedia articles about him.\n\n' +
            '📋 Commands:\n' +
            '/history - View your recent searches\n' +
            '/clear - Clear your search history'
        );
    }

    @Command('history')
    async showHistory(@Ctx() ctx: Context) {
        const userId = ctx.from?.id.toString();

        if (!userId) {
            await ctx.reply('Unable to retrieve your user ID.');
            return;
        }

        try {
            const history = await this.wikipediaService.getUserHistory(userId, 10);

            if (history.length === 0) {
                await ctx.reply('📭 You have no search history yet.');
                return;
            }

            let message = '📚 Your Recent Searches:\n\n';

            history.forEach((item, index) => {
                const date = new Date(item.createdAt).toLocaleDateString();
                message += `${index + 1}. "${item.query}" - ${date}\n`;
                if (item.resultTitle) {
                    message += `   ➜ ${item.resultTitle}\n`;
                }
            });

            await ctx.reply(message);
        } catch (error) {
            await ctx.reply('❌ Error retrieving search history.');
        }
    }

    @Command('clear')
    async clearHistory(@Ctx() ctx: Context) {
        const userId = ctx.from?.id.toString();

        if (!userId) {
            await ctx.reply('Unable to retrieve your user ID.');
            return;
        }

        try {
            await this.wikipediaService.deleteUserHistory(userId);
            await ctx.reply('✅ Your search history has been cleared.');
        } catch (error) {
            await ctx.reply('❌ Error clearing search history.');
        }
    }

    @On('text')
    async onText(@Ctx() ctx: Context) {
        if (ctx.message && 'text' in ctx.message) {
            const messageText = ctx.message.text;

            // Ignore commands
            if (messageText.startsWith('/')) return;
            const query = messageText;

            await ctx.reply('🔍 Searching Wikipedia...');

            try {
                const results = await this.wikipediaService.searchWikipedia(query);

                if (results.length === 0) {
                    await ctx.reply('❌ No results found. Try another search term.');
                    return;
                }

                const userId = ctx.from?.id.toString() || 'unknown';
                const username = ctx.from?.username;

                // Save search history
                await this.wikipediaService.saveSearchHistory(
                    userId,
                    username,
                    query,
                    results[0].title,
                    results[0].url
                );

                // Send results without Markdown to avoid parsing errors
                let message = `📚 Found ${results.length} result${results.length > 1 ? 's' : ''} for "${query}":\n\n`;

                results.forEach((result, index) => {
                    message += `${index + 1}. ${result.title}\n`;
                    message += `${result.snippet.substring(0, 150)}...\n`;
                    message += `🔗 ${result.url}\n\n`;
                });

                // Send as plain text without parse_mode
                await ctx.reply(message);
            } catch (error) {
                console.error('Search error:', error);
                await ctx.reply('❌ Sorry, an error occurred while searching. Please try again.');
            }
        }
    }
}