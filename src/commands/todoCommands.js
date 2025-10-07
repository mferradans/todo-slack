import { createTodo } from '../services/todoService.js';

export const registerTodoCommands = (app) => {
  app.command('/todo', async ({ command, ack, respond }) => {
    await ack();

    const args = command.text.trim().split(' ');
    const subCommand = args[0]?.toLowerCase();

    try {
      if (subCommand === 'add' && args.length > 1) {
        const text = args.slice(1).join(' ');
        await createTodo(command.user_id, text);

        await respond({
          text: `✅ Tarea creada: "${text}"\n\n💡 _Abre la app TodoBot en la barra lateral para ver todas tus tareas_`,
          response_type: 'ephemeral',
        });
      } else {
        await respond({
          text: `📋 *TodoBot - Gestiona tus tareas*\n\n✨ Abre la app *TodoBot* en la barra lateral izquierda para ver la interfaz completa\n\n*Comando rápido:*\n• \`/todo add [texto]\` - Crear tarea rápida`,
          response_type: 'ephemeral',
        });
      }
    } catch (error) {
      console.error('Error en comando /todo:', error);
      await respond({
        text: '❌ Error al procesar el comando. Intenta de nuevo.',
        response_type: 'ephemeral',
      });
    }
  });
};

