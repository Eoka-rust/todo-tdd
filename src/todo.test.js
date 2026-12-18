const {
  createTask,
  toggleTask,
  addTask,
  removeTask,
  findTask,
  countActive,
  summarizeTasks,
  loadTasks,
  scheduleAutosave,
} = require('./todo');

describe('createTask', () => {
  test('возвращает объект задачи с done: false', () => {
    expect(createTask('Купить хлеб')).toEqual({ title: 'Купить хлеб', done: false });
  });

  test.each([
    ['пустая строка', ''],
    ['строка из пробелов', '   '],
    ['undefined', undefined],
    ['null', null],
    ['число', 42],
    ['объект', {}],
  ])('бросает ошибку при невалидном title: %s', (_, badTitle) => {
    expect(() => createTask(badTitle)).toThrow('Название задачи обязательно');
  });
});

describe('toggleTask', () => {
  test('инвертирует done с false на true и не мутирует исходную задачу', () => {
    const task = Object.freeze({ title: 'Прочитать главу', done: false });
    const toggled = toggleTask(task);

    expect(toggled).toEqual({ title: 'Прочитать главу', done: true });
    expect(toggled).not.toBe(task);
    expect(task.done).toBe(false);
  });

  test('инвертирует done с true на false', () => {
    const task = Object.freeze({ title: 'Сделано', done: true });
    const toggled = toggleTask(task);

    expect(toggled).toEqual({ title: 'Сделано', done: false });
    expect(task.done).toBe(true);
  });
});

describe('addTask', () => {
  test('возвращает новый массив с добавленной задачей и не мутирует исходный', () => {
    const tasks = Object.freeze([Object.freeze({ title: 'Старая', done: true })]);
    const result = addTask(tasks, 'Новая');

    expect(result).toEqual([
      { title: 'Старая', done: true },
      { title: 'Новая', done: false },
    ]);
    expect(result).not.toBe(tasks);
    expect(tasks).toEqual([{ title: 'Старая', done: true }]);
    expect(tasks).toHaveLength(1);
  });

  test('добавляет задачу в пустой список', () => {
    const tasks = Object.freeze([]);
    const result = addTask(tasks, 'Первая');

    expect(result).toEqual([{ title: 'Первая', done: false }]);
    expect(tasks).toHaveLength(0);
  });

  test('бросает ошибку при пустом названии и не меняет исходный массив', () => {
    const tasks = Object.freeze([{ title: 'Есть', done: false }]);

    expect(() => addTask(tasks, '  ')).toThrow('Название задачи обязательно');
    expect(tasks).toHaveLength(1);
  });
});

describe('removeTask', () => {
  test('возвращает новый массив без задачи с указанным title и не мутирует исходный', () => {
    const tasks = Object.freeze([
      Object.freeze({ title: 'Купить хлеб', done: false }),
      Object.freeze({ title: 'Позвонить маме', done: true }),
    ]);
    const result = removeTask(tasks, 'Купить хлеб');

    expect(result).toEqual([{ title: 'Позвонить маме', done: true }]);
    expect(result).not.toBe(tasks);
    expect(tasks).toHaveLength(2);
    expect(tasks).toEqual([
      { title: 'Купить хлеб', done: false },
      { title: 'Позвонить маме', done: true },
    ]);
  });

  test('возвращает копию массива, если задачи с таким title нет', () => {
    const tasks = Object.freeze([{ title: 'Остаться', done: false }]);
    const result = removeTask(tasks, 'Несуществующая');

    expect(result).toEqual([{ title: 'Остаться', done: false }]);
    expect(result).not.toBe(tasks);
  });

  test('работает с пустым списком', () => {
    expect(removeTask([], 'Что угодно')).toEqual([]);
  });
});

describe('findTask', () => {
  const tasks = [
    { title: 'Первая', done: false },
    { title: 'Вторая', done: true },
  ];

  test('возвращает задачу с указанным title', () => {
    expect(findTask(tasks, 'Вторая')).toBe(tasks[1]);
    expect(findTask(tasks, 'Вторая')).toEqual({ title: 'Вторая', done: true });
  });

  test('возвращает undefined, если задачи с таким title нет', () => {
    expect(findTask(tasks, 'Третья')).toBeUndefined();
    expect(findTask([], 'Любая')).toBeUndefined();
  });
});

describe('countActive', () => {
  test('считает только невыполненные задачи', () => {
    const tasks = [
      { title: 'A', done: false },
      { title: 'B', done: true },
      { title: 'C', done: false },
    ];

    expect(countActive(tasks)).toBe(2);
  });

  test('возвращает 0 для пустого списка и списка из выполненных задач', () => {
    expect(countActive([])).toBe(0);
    expect(countActive([{ title: 'A', done: true }])).toBe(0);
  });
});

describe('summarizeTasks', () => {
  test('возвращает сводку с total, active, done и titles без мутации входа', () => {
    const tasks = Object.freeze([
      Object.freeze({ title: 'A', done: false }),
      Object.freeze({ title: 'B', done: true }),
      Object.freeze({ title: 'C', done: false }),
    ]);

    expect(summarizeTasks(tasks)).toEqual({
      total: 3,
      active: 2,
      done: 1,
      titles: ['A', 'B', 'C'],
    });
  });

  test('корректно суммирует пустой список', () => {
    expect(summarizeTasks([])).toEqual({ total: 0, active: 0, done: 0, titles: [] });
  });

  test('снимок сводки для смешанного списка задач', () => {
    const tasks = [
      { title: 'Написать код', done: true },
      { title: 'Написать тесты', done: false },
      { title: 'Сделать рефакторинг', done: false },
    ];

    expect(summarizeTasks(tasks)).toMatchSnapshot();
  });
});

describe('loadTasks', () => {
  test('загружает названия из api.fetchTitles и возвращает массив задач', async () => {
    const api = {
      fetchTitles: jest.fn().mockResolvedValue(['Задача 1', 'Задача 2']),
    };

    const tasks = await loadTasks(api);

    expect(tasks).toEqual([
      { title: 'Задача 1', done: false },
      { title: 'Задача 2', done: false },
    ]);
    expect(api.fetchTitles).toHaveBeenCalledTimes(1);
    expect(api.fetchTitles).toHaveBeenCalledWith();
  });

  test('возвращает пустой массив, если api вернул пустой список', async () => {
    const api = {
      fetchTitles: jest.fn().mockResolvedValue([]),
    };

    await expect(loadTasks(api)).resolves.toEqual([]);
    expect(api.fetchTitles).toHaveBeenCalledTimes(1);
  });

  test('пробрасывает ошибку сети из api.fetchTitles', async () => {
    const api = {
      fetchTitles: jest.fn().mockRejectedValue(new Error('Сеть недоступна')),
    };

    await expect(loadTasks(api)).rejects.toThrow('Сеть недоступна');
    expect(api.fetchTitles).toHaveBeenCalledTimes(1);
  });
});

describe('scheduleAutosave', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('планирует сохранение через 1000 мс по умолчанию', () => {
    const storage = { save: jest.fn() };
    const tasks = [{ title: 'A', done: false }];

    const timerId = scheduleAutosave(storage, tasks);

    expect(timerId).toBeDefined();
    expect(storage.save).not.toHaveBeenCalled();

    jest.advanceTimersByTime(999);
    expect(storage.save).not.toHaveBeenCalled();

    jest.advanceTimersByTime(1);
    expect(storage.save).toHaveBeenCalledTimes(1);
    expect(storage.save).toHaveBeenCalledWith(tasks);
  });

  test('учитывает переданную задержку', () => {
    const storage = { save: jest.fn() };
    const tasks = [{ title: 'B', done: true }];

    scheduleAutosave(storage, tasks, 300);

    jest.advanceTimersByTime(299);
    expect(storage.save).not.toHaveBeenCalled();

    jest.advanceTimersByTime(1);
    expect(storage.save).toHaveBeenCalledTimes(1);
    expect(storage.save).toHaveBeenCalledWith(tasks);
  });
});
