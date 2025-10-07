import dotenv from 'dotenv';
import http from 'http';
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

const PORT = process.env.PORT || 3000;

const server = http.createServer((req, res) => {
  if (req.url === '/health' || req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      status: 'ok', 
      message: 'TodoBot está funcionando',
      timestamp: new Date().toISOString()
    }));
  } else {
    res.writeHead(404);
    res.end('Not Found');
  }
});

(async () => {
  await app.start();
  console.log('⚡️ TodoBot (Slack) está corriendo!');
  
  server.listen(PORT, () => {
    console.log(`🌐 Servidor HTTP escuchando en puerto ${PORT}`);
  });
})();

