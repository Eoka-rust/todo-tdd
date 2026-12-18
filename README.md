# Todo TDD

[![CI](https://github.com/Eoka-rust/todo-tdd/actions/workflows/ci.yml/badge.svg)](https://github.com/Eoka-rust/todo-tdd/actions/workflows/ci.yml)

Учебный портфолио-кейс: модуль управления задачами, спроектированный по TDD, с полным покрытием тестами на Jest.

![Coverage](docs/coverage.jpg)

## Стек

- JavaScript (CommonJS-модули)
- Jest 29 + babel-jest + `@babel/preset-env`
- GitHub Actions (CI)

## Запуск

```bash
npm install
npm test              # прогон тестов
npm run test:coverage # тесты + отчёт покрытия
npm run test:watch    # режим наблюдения
```

## API модуля `src/todo.js`

### Чистые функции (не мутируют вход)

| Функция | Поведение |
| --- | --- |
| `createTask(title)` | Возвращает `{ title, done: false }`. На пустом/нестроковом `title` бросает ошибку `"Название задачи обязательно"`. |
| `toggleTask(task)` | Возвращает копию задачи с инвертированным `done`. Исходную не меняет. |
| `addTask(tasks, title)` | Возвращает новый массив с добавленной задачей (внутри `createTask`). |
| `removeTask(tasks, title)` | Возвращает новый массив без задачи с указанным `title`. |
| `findTask(tasks, title)` | Возвращает задачу с этим `title` или `undefined`. |
| `countActive(tasks)` | Возвращает число невыполненных задач. |
| `summarizeTasks(tasks)` | Возвращает `{ total, active, done, titles }`. |

### Функции с зависимостями (в тестах изолированы моками)

| Функция | Поведение |
| --- | --- |
| `loadTasks(api)` | Асинхронно берёт `api.fetchTitles()` и возвращает массив задач. Ошибку сети пробрасывает. |
| `scheduleAutosave(storage, tasks, delay = 1000)` | Планирует `storage.save(tasks)` через `delay` мс (`setTimeout`). Возвращает id таймера. |

## Что проверяет набор тестов

- **Матчеры значений** — `toEqual` для объектов и массивов, `toBe` для ссылок.
- **Ошибки** — `toThrow` с обёрткой `() =>` на невалидные названия.
- **Параметризация** — `test.each` с таблицей «плохих» входов `createTask`.
- **Иммутабельность** — исходные задачи и массивы заморожены через `Object.freeze`; тесты проверяют, что `toggleTask`, `addTask`, `removeTask` их не меняют.
- **Мок зависимости** — `loadTasks` с `jest.fn()` и `toHaveBeenCalledTimes`.
- **Асинхронность** — `mockResolvedValue` + `await`, ошибка сети через `mockRejectedValue` + `rejects.toThrow`.
- **Виртуальное время** — `jest.useFakeTimers()`, `not.toHaveBeenCalled()` до прокрутки, `advanceTimersByTime`, `toHaveBeenCalledWith`, `jest.useRealTimers()` в `afterEach`.
- **Снимок** — `toMatchSnapshot` для `summarizeTasks`.
- **Покрытие** — порог 90% по всем четырём метрикам, фактически 100%.

## Результаты

| Метрика | Покрытие |
| --- | --- |
| Statements | 100% |
| Branches | 100% |
| Functions | 100% |
| Lines | 100% |

Тесты: 27 passed, 1 snapshot.

## CI

Workflow `.github/workflows/ci.yml` запускается на каждый push в `main` и на каждый pull request: устанавливает зависимости (`npm ci`), прогоняет `npm test` и `npm run test:coverage`.
