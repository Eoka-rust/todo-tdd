function createTask(title) {
  if (typeof title !== 'string' || title.trim() === '') {
    throw new Error('Название задачи обязательно');
  }
  return { title, done: false };
}

function toggleTask(task) {
  return { ...task, done: !task.done };
}

function addTask(tasks, title) {
  return [...tasks, createTask(title)];
}

function removeTask(tasks, title) {
  return tasks.filter((task) => task.title !== title);
}

function findTask(tasks, title) {
  return tasks.find((task) => task.title === title);
}

function countActive(tasks) {
  return tasks.filter((task) => !task.done).length;
}

function summarizeTasks(tasks) {
  const done = tasks.filter((task) => task.done).length;
  return {
    total: tasks.length,
    active: tasks.length - done,
    done,
    titles: tasks.map((task) => task.title),
  };
}

async function loadTasks(api) {
  const titles = await api.fetchTitles();
  return titles.map((title) => createTask(title));
}

function scheduleAutosave(storage, tasks, delay = 1000) {
  return setTimeout(() => storage.save(tasks), delay);
}

module.exports = {
  createTask,
  toggleTask,
  addTask,
  removeTask,
  findTask,
  countActive,
  summarizeTasks,
  loadTasks,
  scheduleAutosave,
};
