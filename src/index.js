import dotenv from 'dotenv';
import pkg from '@slack/bolt';
const { App } = pkg;
import { connectDB } from './config/database.js';
import { registerTodoCommands } from './commands/todoCommands.js';
import { registerTodoActions, registerTodoViews } from './actions/todoActions.js';

dotenv.config();

await connectDB();

const app = new App({
  token: process.env.SLACK_BOT_TOKEN,
  signingSecret: process.env.SLACK_SIGNING_SECRET,
  socketMode: true,
  appToken: process.env.SLACK_APP_TOKEN,
  port: process.env.PORT || 3000,
});

registerTodoCommands(app);
registerTodoActions(app);
registerTodoViews(app);

app.event('app_home_opened', async ({ event, client }) => {
  try {
    const { getTodos } = await import('./services/todoService.js');
    const { createHomeBlocks } = await import('./utils/blocks.js');
    
    const todos = await getTodos(event.user);
    const blocks = createHomeBlocks(todos);

    await client.views.publish({
      user_id: event.user,
      view: {
        type: 'home',
        blocks,
      },
    });
  } catch (error) {
    console.error('Error publicando home tab:', error);
  }
});

(async () => {
  await app.start();
  console.log('⚡️ TodoBot está corriendo!');
})();

