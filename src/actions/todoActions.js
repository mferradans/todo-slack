import { toggleTodo, deleteTodo, getTodos, createTodo, addSubtask, toggleSubtask, searchTodos } from '../services/todoService.js';
import { getCategories, createCategory } from '../services/categoryService.js';
import { createHomeBlocks, createTodoModal, createSubtasksModal, createFilterModal, createSearchModal, createAddSubtaskModal } from '../utils/blocks.js';

export const registerTodoActions = (app) => {
  app.action('open_create_modal', async ({ ack, body, client }) => {
    await ack();

    try {
      const categories = await getCategories(body.user.id);
      
      await client.views.open({
        trigger_id: body.trigger_id,
        view: createTodoModal(categories),
      });
    } catch (error) {
      console.error('Error al abrir modal de creación:', error);
    }
  });

  app.action('open_filter_modal', async ({ ack, body, client }) => {
    await ack();

    try {
      const categories = await getCategories(body.user.id);
      
      await client.views.open({
        trigger_id: body.trigger_id,
        view: createFilterModal(categories),
      });
    } catch (error) {
      console.error('Error al abrir modal de filtros:', error);
    }
  });

  app.action('open_search_modal', async ({ ack, body, client }) => {
    await ack();

    try {
      await client.views.open({
        trigger_id: body.trigger_id,
        view: createSearchModal(),
      });
    } catch (error) {
      console.error('Error al abrir modal de búsqueda:', error);
    }
  });

  app.action('show_all', async ({ ack, body, client }) => {
    await ack();

    const userId = body.user.id;

    try {
      const todos = await getTodos(userId);
      await refreshHomeTab(client, userId, todos, false);
    } catch (error) {
      console.error('Error al mostrar todas las tareas:', error);
    }
  });

  app.action(/^view_subtasks_/, async ({ action, ack, body, client }) => {
    await ack();

    const todoId = action.value;
    const userId = body.user.id;

    try {
      const todos = await getTodos(userId);
      const todo = todos.find(t => t.id === todoId);
      
      if (todo) {
        await client.views.open({
          trigger_id: body.trigger_id,
          view: createSubtasksModal(todo),
        });
      }
    } catch (error) {
      console.error('Error al abrir modal de subtareas:', error);
    }
  });

  app.action(/^add_subtask_/, async ({ action, ack, body, client }) => {
    await ack();

    const todoId = action.value;

    try {
      await client.views.push({
        trigger_id: body.trigger_id,
        view: createAddSubtaskModal(todoId),
      });
    } catch (error) {
      console.error('Error al abrir modal de agregar subtarea:', error);
    }
  });

  app.action(/^home_toggle_/, async ({ action, ack, body, client }) => {
    await ack();

    const todoId = action.value;
    const userId = body.user.id;

    try {
      const todos = await getTodos(userId);
      const todo = todos.find(t => t.id === todoId);
      
      if (todo) {
        await toggleTodo(userId, todoId, !todo.completed);
        const updatedTodos = await getTodos(userId);
        await refreshHomeTab(client, userId, updatedTodos, false);
      }
    } catch (error) {
      console.error('Error al toggle tarea desde home:', error);
    }
  });

  app.action(/^home_delete_/, async ({ ack, body, client }) => {
    await ack();

    const todoId = body.actions[0].value;
    const userId = body.user.id;

    try {
      await deleteTodo(userId, todoId);
      const todos = await getTodos(userId);
      await refreshHomeTab(client, userId, todos, false);
    } catch (error) {
      console.error('Error al eliminar tarea desde home:', error);
    }
  });

  app.action(/^toggle_subtask_/, async ({ action, ack, body, client }) => {
    await ack();

    const [todoId, subtaskId] = action.value.split('|');
    const userId = body.user.id;

    try {
      await toggleSubtask(userId, todoId, subtaskId);
      
      const todos = await getTodos(userId);
      const todo = todos.find(t => t.id === todoId);
      
      if (todo) {
        await client.views.update({
          view_id: body.view.id,
          view: createSubtasksModal(todo),
        });
      }

      await refreshHomeTab(client, userId, todos, false);
    } catch (error) {
      console.error('Error al toggle subtarea:', error);
    }
  });
};

export const registerTodoViews = (app) => {
  app.view('create_todo_modal', async ({ ack, body, view, client }) => {
    await ack();

    const userId = body.user.id;
    const values = view.state.values;
    
    const text = values.todo_text.text_input.value;
    const dueDate = values.due_date?.date_input?.selected_date;
    const priority = values.priority.priority_select.selected_option.value;
    
    let category = values.category?.category_select?.selected_option?.value;
    const newCategory = values.new_category?.new_category_input?.value;

    try {
      if (newCategory) {
        await createCategory(userId, newCategory);
        category = newCategory;
      }

      await createTodo(userId, text, dueDate, priority, category);

      const todos = await getTodos(userId);
      await refreshHomeTab(client, userId, todos, false);
    } catch (error) {
      console.error('Error al crear tarea desde modal:', error);
    }
  });

  app.view('filter_modal', async ({ ack, body, view, client }) => {
    await ack();

    const userId = body.user.id;
    const values = view.state.values;
    
    const filters = {};
    
    if (values.sort_by?.sort_select?.selected_option) {
      filters.sortBy = values.sort_by.sort_select.selected_option.value;
    }
    
    if (values.filter_priority?.priority_filter?.selected_option) {
      filters.priority = values.filter_priority.priority_filter.selected_option.value;
    }
    
    if (values.filter_category?.category_filter?.selected_option) {
      filters.category = values.filter_category.category_filter.selected_option.value;
    }

    try {
      const todos = await getTodos(userId, filters);
      await refreshHomeTab(client, userId, todos, true);
    } catch (error) {
      console.error('Error al aplicar filtros:', error);
    }
  });

  app.view('search_modal', async ({ ack, body, view, client }) => {
    await ack();

    const userId = body.user.id;
    const values = view.state.values;
    
    const searchText = values.search_text.search_input.value;

    try {
      const todos = await searchTodos(userId, searchText);
      await refreshHomeTab(client, userId, todos, true);
    } catch (error) {
      console.error('Error al buscar tareas:', error);
    }
  });

  app.view(/^add_subtask_modal_/, async ({ ack, body, view, client }) => {
    await ack();

    const userId = body.user.id;
    const todoId = view.callback_id.replace('add_subtask_modal_', '');
    const values = view.state.values;
    
    const subtaskText = values.subtask_text.text_input.value;

    try {
      await addSubtask(userId, todoId, subtaskText);
      
      const todos = await getTodos(userId);
      await refreshHomeTab(client, userId, todos, false);
    } catch (error) {
      console.error('Error al agregar subtarea:', error);
    }
  });

  app.view(/^subtasks_modal_/, async ({ ack }) => {
    await ack();
  });
};

async function refreshHomeTab(client, userId, todos, isFiltered = false) {
  try {
    const blocks = createHomeBlocks(todos, isFiltered);

    await client.views.publish({
      user_id: userId,
      view: {
        type: 'home',
        blocks,
      },
    });
  } catch (error) {
    console.error('Error refreshing home tab:', error);
  }
}
