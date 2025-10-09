import { Todo } from '../config/database.js';

export const createTodo = async (userId, text, dueDate = null, priority = 'media', category = null) => {
  const todo = await Todo.create({
    userId,
    creatorId: userId,
    assignedUsers: [userId],
    text,
    completed: false,
    priority,
    category,
    dueDate,
    subtasks: [],
  });

  return formatTodo(todo);
};

function formatTodo(todo) {
  return {
    id: todo._id.toString(),
    text: todo.text,
    completed: todo.completed,
    priority: todo.priority,
    category: todo.category,
    dueDate: todo.dueDate,
    subtasks: todo.subtasks || [],
    creatorId: todo.creatorId,
    assignedUsers: todo.assignedUsers || [],
    createdAt: todo.createdAt.toISOString(),
    updatedAt: todo.updatedAt.toISOString(),
  };
}

export const getTodos = async (userId, filters = {}) => {
  const query = { assignedUsers: userId };
  
  if (filters.completed !== undefined) {
    query.completed = filters.completed;
  }
  
  if (filters.priority) {
    query.priority = filters.priority;
  }
  
  if (filters.category) {
    query.category = filters.category;
  }

  let sortBy = {};
  
  if (filters.sortBy === 'priority') {
    const priorityOrder = { 'alta': 1, 'media': 2, 'baja': 3 };
    const todos = await Todo.find(query);
    return todos
      .sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority])
      .map(formatTodo);
  } else if (filters.sortBy === 'dueDate') {
    sortBy = { dueDate: 1, createdAt: -1 };
  } else {
    sortBy = { createdAt: -1 };
  }

  const todos = await Todo.find(query).sort(sortBy);
  return todos.map(formatTodo);
};

export const updateTodo = async (userId, todoId, updates) => {
  await Todo.findOneAndUpdate(
    { _id: todoId, assignedUsers: userId },
    { ...updates, updatedAt: new Date() }
  );
};

export const deleteTodo = async (userId, todoId) => {
  await Todo.findOneAndDelete({ _id: todoId, assignedUsers: userId });
};

export const toggleTodo = async (userId, todoId, completed) => {
  await updateTodo(userId, todoId, { completed });
};

export const addSubtask = async (userId, todoId, subtaskText) => {
  const todo = await Todo.findOne({ _id: todoId, assignedUsers: userId });
  if (todo) {
    todo.subtasks.push({ text: subtaskText, completed: false });
    todo.updatedAt = new Date();
    await todo.save();
  }
};

export const toggleSubtask = async (userId, todoId, subtaskId) => {
  const todo = await Todo.findOne({ _id: todoId, assignedUsers: userId });
  if (todo) {
    const subtask = todo.subtasks.id(subtaskId);
    if (subtask) {
      subtask.completed = !subtask.completed;
      todo.updatedAt = new Date();
      await todo.save();
    }
  }
};

export const searchTodos = async (userId, searchText) => {
  const todos = await Todo.find({
    assignedUsers: userId,
    text: { $regex: searchText, $options: 'i' }
  }).sort({ createdAt: -1 });
  
  return todos.map(formatTodo);
};

export const assignUser = async (userId, todoId, userToAssign) => {
  const todo = await Todo.findOne({ _id: todoId, assignedUsers: userId });
  if (todo && !todo.assignedUsers.includes(userToAssign)) {
    todo.assignedUsers.push(userToAssign);
    todo.updatedAt = new Date();
    await todo.save();
  }
};

export const unassignUser = async (userId, todoId, userToUnassign) => {
  const todo = await Todo.findOne({ _id: todoId, assignedUsers: userId });
  if (todo) {
    todo.assignedUsers = todo.assignedUsers.filter(u => u !== userToUnassign);
    todo.updatedAt = new Date();
    await todo.save();
  }
};

export const getTodoById = async (userId, todoId) => {
  const todo = await Todo.findOne({ _id: todoId, assignedUsers: userId });
  return todo ? formatTodo(todo) : null;
};
