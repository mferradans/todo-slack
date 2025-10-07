export const getPrioritySymbol = (priority) => {
  const symbols = {
    'alta': '■',
    'media': '▪',
    'baja': '·',
  };
  return symbols[priority] || '·';
};

export const getPriorityText = (priority) => {
  const texts = {
    'alta': 'Alta',
    'media': 'Media',
    'baja': 'Baja',
  };
  return texts[priority] || 'Media';
};

export const getTimeAgo = (date) => {
  const now = new Date();
  const created = new Date(date);
  const diffMs = now - created;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Ahora';
  if (diffMins < 60) return `${diffMins}m`;
  if (diffHours < 24) return `${diffHours}h`;
  if (diffDays === 1) return 'Ayer';
  if (diffDays < 7) return `${diffDays}d`;
  
  return created.toLocaleDateString('es-ES', { day: '2-digit', month: 'short' });
};

export const getDueDateInfo = (dueDate) => {
  if (!dueDate) return null;
  
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const due = new Date(dueDate);
  due.setHours(0, 0, 0, 0);
  
  const diffDays = Math.ceil((due - now) / 86400000);
  
  if (diffDays < 0) return { text: `! Vencida`, urgent: true };
  if (diffDays === 0) return { text: `! Hoy`, urgent: true };
  if (diffDays === 1) return { text: `Mañana`, urgent: false };
  if (diffDays <= 7) return { text: `${diffDays}d`, urgent: false };
  
  return { text: due.toLocaleDateString('es-ES', { day: '2-digit', month: 'short' }), urgent: false };
};

export const getSubtaskProgress = (subtasks) => {
  if (!subtasks || subtasks.length === 0) return null;
  
  const completed = subtasks.filter(st => st.completed).length;
  const total = subtasks.length;
  const percentage = Math.round((completed / total) * 100);
  
  return { completed, total, percentage };
};

export const createProgressBar = (percentage) => {
  const filled = Math.round(percentage / 10);
  const empty = 10 - filled;
  return '█'.repeat(filled) + '░'.repeat(empty);
};
