import {
  getPrioritySymbol,
  getTimeAgo,
  getDueDateInfo,
  getSubtaskProgress,
  createProgressBar,
} from './helpers.js';

export const createHomeBlocks = (todos, isFiltered = false) => {
  const pending = todos.filter(t => !t.completed);
  const completed = todos.filter(t => t.completed);
  
  const blocks = [
    {
      type: 'header',
      text: {
        type: 'plain_text',
        text: 'Todo-MELI',
      },
    },
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `*${pending.length}* pendientes  •  *${completed.length}* completadas  •  *${todos.length}* total`,
      },
    },
    {
      type: 'actions',
      elements: [
        {
          type: 'button',
          text: {
            type: 'plain_text',
            text: '+ Nueva Tarea',
          },
          action_id: 'open_create_modal',
          style: 'primary',
        },
        {
          type: 'button',
          text: {
            type: 'plain_text',
            text: 'Buscar',
          },
          action_id: 'open_search_modal',
        },
        {
          type: 'button',
          text: {
            type: 'plain_text',
            text: 'Filtros',
          },
          action_id: 'open_filter_modal',
        },
      ],
    },
  ];

  if (isFiltered) {
    blocks.push({
      type: 'actions',
      elements: [
        {
          type: 'button',
          text: {
            type: 'plain_text',
            text: 'Ver Todas',
          },
          action_id: 'show_all',
        },
      ],
    });
  }

  blocks.push({ type: 'divider' });

  if (todos.length === 0) {
    blocks.push({
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: '_No hay tareas_',
      },
    });
  } else {
    if (pending.length > 0) {
      blocks.push({
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `*Pendientes* (${pending.length})`,
        },
      });

      pending.forEach(todo => {
        blocks.push(...createTodoBlocks(todo));
      });
    }

    if (completed.length > 0) {
      blocks.push(
        { type: 'divider' },
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `*Completadas* (${completed.length})`,
          },
        }
      );

      completed.forEach(todo => {
        blocks.push(...createTodoBlocks(todo));
      });
    }
  }

  return blocks;
};

function createTodoBlocks(todo) {
  const timeAgo = getTimeAgo(todo.createdAt);
  const dueDateInfo = getDueDateInfo(todo.dueDate);
  const subtaskProgress = getSubtaskProgress(todo.subtasks);

  const checkSymbol = todo.completed ? '[x]' : '[ ]';
  const textStyle = todo.completed ? '~' : '';

  let metadata = [];
  
  metadata.push(`Prioridad: ${todo.priority}`);
  
  if (todo.category) {
    metadata.push(`Cat: ${todo.category}`);
  }

  if (dueDateInfo) {
    const label = dueDateInfo.urgent ? 'Vence' : 'Fecha';
    metadata.push(`${label}: ${dueDateInfo.text}`);
  }

  metadata.push(`Creada: ${timeAgo}`);

  if (subtaskProgress) {
    const progressBar = createProgressBar(subtaskProgress.percentage);
    metadata.push(`Subtareas: ${progressBar} ${subtaskProgress.completed}/${subtaskProgress.total}`);
  }

  if (todo.assignedUsers && todo.assignedUsers.length > 1) {
    metadata.push(`Personas: ${todo.assignedUsers.length}`);
  }

  const todoText = `${checkSymbol} ${textStyle}*${todo.text}*${textStyle}\n${metadata.join(' | ')}`;

  const blocks = [
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: todoText,
      },
    },
    {
      type: 'actions',
      elements: [
        {
          type: 'button',
          text: {
            type: 'plain_text',
            text: todo.completed ? 'Reabrir' : 'Completar',
          },
          action_id: `home_toggle_${todo.id}`,
          value: todo.id,
          style: todo.completed ? undefined : 'primary',
        },
        {
          type: 'button',
          text: {
            type: 'plain_text',
            text: 'Subtareas',
          },
          action_id: `view_subtasks_${todo.id}`,
          value: todo.id,
        },
        {
          type: 'button',
          text: {
            type: 'plain_text',
            text: '+ Asignar',
          },
          action_id: `assign_users_${todo.id}`,
          value: todo.id,
        },
        {
          type: 'button',
          text: {
            type: 'plain_text',
            text: 'Ver personas',
          },
          action_id: `view_assigned_${todo.id}`,
          value: todo.id,
        },
        {
          type: 'button',
          text: {
            type: 'plain_text',
            text: 'Eliminar',
          },
          action_id: `home_delete_${todo.id}`,
          value: todo.id,
          style: 'danger',
        },
      ],
    },
  ];

  return blocks;
}

export const createTodoModal = (categories = []) => {
  const blocks = [
    {
      type: 'input',
      block_id: 'todo_text',
      label: {
        type: 'plain_text',
        text: 'Tarea',
      },
      element: {
        type: 'plain_text_input',
        action_id: 'text_input',
        multiline: true,
        placeholder: {
          type: 'plain_text',
          text: '¿Qué necesitas hacer?',
        },
      },
    },
    {
      type: 'input',
      block_id: 'priority',
      label: {
        type: 'plain_text',
        text: 'Prioridad',
      },
      element: {
        type: 'static_select',
        action_id: 'priority_select',
        initial_option: {
          text: {
            type: 'plain_text',
            text: 'Media',
          },
          value: 'media',
        },
        options: [
          {
            text: {
              type: 'plain_text',
              text: 'Alta',
            },
            value: 'alta',
          },
          {
            text: {
              type: 'plain_text',
              text: 'Media',
            },
            value: 'media',
          },
          {
            text: {
              type: 'plain_text',
              text: 'Baja',
            },
            value: 'baja',
          },
        ],
      },
    },
  ];

  if (categories.length > 0) {
    blocks.push({
      type: 'input',
      block_id: 'category',
      optional: true,
      label: {
        type: 'plain_text',
        text: 'Categoría (opcional)',
      },
      element: {
        type: 'static_select',
        action_id: 'category_select',
        options: categories.map(cat => ({
          text: {
            type: 'plain_text',
            text: cat.name,
          },
          value: cat.name,
        })),
      },
    });
  }

  blocks.push(
    {
      type: 'input',
      block_id: 'new_category',
      optional: true,
      label: {
        type: 'plain_text',
        text: 'O crear nueva categoría',
      },
      element: {
        type: 'plain_text_input',
        action_id: 'new_category_input',
        placeholder: {
          type: 'plain_text',
          text: 'Nombre de categoría...',
        },
      },
    },
    {
      type: 'input',
      block_id: 'due_date',
      optional: true,
      label: {
        type: 'plain_text',
        text: 'Fecha límite (opcional)',
      },
      element: {
        type: 'datepicker',
        action_id: 'date_input',
        placeholder: {
          type: 'plain_text',
          text: 'Selecciona fecha',
        },
      },
    }
  );

  return {
    type: 'modal',
    callback_id: 'create_todo_modal',
    title: {
      type: 'plain_text',
      text: 'Nueva Tarea',
    },
    submit: {
      type: 'plain_text',
      text: 'Crear',
    },
    close: {
      type: 'plain_text',
      text: 'Cancelar',
    },
    blocks,
  };
};

export const createSubtasksModal = (todo) => {
  const blocks = [
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `*Subtareas de:*\n${todo.text}`,
      },
    },
    {
      type: 'divider',
    },
  ];

  if (todo.subtasks && todo.subtasks.length > 0) {
    todo.subtasks.forEach((subtask) => {
      const symbol = subtask.completed ? '[x]' : '[ ]';
      const style = subtask.completed ? '~' : '';
      
      blocks.push({
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `${symbol} ${style}${subtask.text}${style}`,
        },
        accessory: {
          type: 'button',
          text: {
            type: 'plain_text',
            text: subtask.completed ? 'Reabrir' : 'Completar',
          },
          action_id: `toggle_subtask_${todo.id}_${subtask._id}`,
          value: `${todo.id}|${subtask._id}`,
        },
      });
    });

    blocks.push({ type: 'divider' });
  } else {
    blocks.push({
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: '_No hay subtareas aún_',
      },
    });
  }

  blocks.push({
    type: 'actions',
    elements: [
      {
        type: 'button',
        text: {
          type: 'plain_text',
          text: '+ Agregar Subtarea',
        },
        action_id: `add_subtask_${todo.id}`,
        value: todo.id,
        style: 'primary',
      },
    ],
  });

  return {
    type: 'modal',
    callback_id: `subtasks_modal_${todo.id}`,
    title: {
      type: 'plain_text',
      text: 'Subtareas',
    },
    close: {
      type: 'plain_text',
      text: 'Cerrar',
    },
    blocks,
  };
};

export const createFilterModal = (categories = []) => {
  const blocks = [
    {
      type: 'input',
      block_id: 'sort_by',
      label: {
        type: 'plain_text',
        text: 'Ordenar por',
      },
      optional: true,
      element: {
        type: 'static_select',
        action_id: 'sort_select',
        options: [
          {
            text: {
              type: 'plain_text',
              text: 'Más recientes',
            },
            value: 'recent',
          },
          {
            text: {
              type: 'plain_text',
              text: 'Prioridad',
            },
            value: 'priority',
          },
          {
            text: {
              type: 'plain_text',
              text: 'Fecha límite',
            },
            value: 'dueDate',
          },
        ],
      },
    },
    {
      type: 'input',
      block_id: 'filter_priority',
      label: {
        type: 'plain_text',
        text: 'Filtrar por prioridad',
      },
      optional: true,
      element: {
        type: 'static_select',
        action_id: 'priority_filter',
        options: [
          {
            text: {
              type: 'plain_text',
              text: 'Alta',
            },
            value: 'alta',
          },
          {
            text: {
              type: 'plain_text',
              text: 'Media',
            },
            value: 'media',
          },
          {
            text: {
              type: 'plain_text',
              text: 'Baja',
            },
            value: 'baja',
          },
        ],
      },
    },
  ];

  if (categories.length > 0) {
    blocks.push({
      type: 'input',
      block_id: 'filter_category',
      label: {
        type: 'plain_text',
        text: 'Filtrar por categoría',
      },
      optional: true,
      element: {
        type: 'static_select',
        action_id: 'category_filter',
        options: categories.map(cat => ({
          text: {
            type: 'plain_text',
            text: cat.name,
          },
          value: cat.name,
        })),
      },
    });
  }

  return {
    type: 'modal',
    callback_id: 'filter_modal',
    title: {
      type: 'plain_text',
      text: 'Filtros y Orden',
    },
    submit: {
      type: 'plain_text',
      text: 'Aplicar',
    },
    close: {
      type: 'plain_text',
      text: 'Cancelar',
    },
    blocks,
  };
};

export const createSearchModal = () => {
  return {
    type: 'modal',
    callback_id: 'search_modal',
    title: {
      type: 'plain_text',
      text: 'Buscar Tareas',
    },
    submit: {
      type: 'plain_text',
      text: 'Buscar',
    },
    close: {
      type: 'plain_text',
      text: 'Cancelar',
    },
    blocks: [
      {
        type: 'input',
        block_id: 'search_text',
        label: {
          type: 'plain_text',
          text: 'Buscar',
        },
        element: {
          type: 'plain_text_input',
          action_id: 'search_input',
          placeholder: {
            type: 'plain_text',
            text: 'Escribe para buscar...',
          },
        },
      },
    ],
  };
};

export const createAddSubtaskModal = (todoId) => {
  return {
    type: 'modal',
    callback_id: `add_subtask_modal_${todoId}`,
    title: {
      type: 'plain_text',
      text: 'Nueva Subtarea',
    },
    submit: {
      type: 'plain_text',
      text: 'Agregar',
    },
    close: {
      type: 'plain_text',
      text: 'Cancelar',
    },
    blocks: [
      {
        type: 'input',
        block_id: 'subtask_text',
        label: {
          type: 'plain_text',
          text: 'Subtarea',
        },
        element: {
          type: 'plain_text_input',
          action_id: 'text_input',
          placeholder: {
            type: 'plain_text',
            text: 'Descripción...',
          },
        },
      },
    ],
  };
};

export const createAssignUsersModal = (todo) => {
  const blocks = [
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `*Asignar personas a:*\n${todo.text}`,
      },
    },
    {
      type: 'input',
      block_id: 'users_select',
      label: {
        type: 'plain_text',
        text: 'Selecciona usuarios',
      },
      element: {
        type: 'multi_users_select',
        action_id: 'users_input',
        placeholder: {
          type: 'plain_text',
          text: 'Buscar personas...',
        },
      },
    },
  ];

  if (todo.assignedUsers && todo.assignedUsers.length > 0) {
    blocks.push(
      {
        type: 'divider',
      },
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `*Personas asignadas actualmente:*`,
        },
      }
    );

    todo.assignedUsers.forEach((userId) => {
      blocks.push({
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `<@${userId}>`,
        },
        accessory: {
          type: 'button',
          text: {
            type: 'plain_text',
            text: 'Quitar',
          },
          action_id: `unassign_user_${todo.id}_${userId}`,
          value: `${todo.id}|${userId}`,
          style: 'danger',
        },
      });
    });
  }

  return {
    type: 'modal',
    callback_id: `assign_users_modal_${todo.id}`,
    title: {
      type: 'plain_text',
      text: 'Asignar Personas',
    },
    submit: {
      type: 'plain_text',
      text: 'Asignar',
    },
    close: {
      type: 'plain_text',
      text: 'Cerrar',
    },
    blocks,
  };
};
