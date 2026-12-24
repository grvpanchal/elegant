import { Todo } from '../state/todo/todo.type';

// const config = {
//   apiEndpoint: "http://localhost:3000/api",
// };

const TODO = 'todo';

if (!localStorage.getItem(TODO)) {
  localStorage.setItem(TODO, '[]');
}

interface ApiOptions {
  method: string;
  body?: any;
}

export default function fetchApi(path = '', options: ApiOptions = { method: 'GET', body: {} }) {
  // return fetch(config.apiEndpoint + path, options);
  if (path === '/todos' && options.method === 'GET') {
    return getTodo();
  } else if (path === '/todos' && options.method === 'POST') {
    return addTodo(options.body);
  } else if (path === '/todos' && options.method === 'PUT') {
    return updateTodo(options.body);
  } else if (path === '/todos' && options.method === 'DELETE') {
    return removeTodo(options.body);
  }
  return undefined;
}

const wait = <T>(callback: () => T, t: number) =>
  new Promise<T>((resolve) => setTimeout(() => resolve(callback()), t));

export const getTodo = async (mockError?: boolean) => {
  try {
    if (mockError) throw new Error();
    const todoResponse = await wait(() => localStorage.getItem(TODO), 500);
    return { json: async (): Promise<Todo[]> => JSON.parse(todoResponse || '[]') };
  } catch (e) {
    const message = 'Unable to get Items';
    console.error(message);
    throw message;
  }
};

export const modifyTodo = async (
  modifyAction: (todoList: Todo[]) => string,
  { todoItem, mockError }: { todoItem: Partial<Todo>; mockError?: boolean },
) => {
  try {
    if (mockError) throw new Error();
    const todoListResponse = await getTodo();
    const todoList = await todoListResponse.json();
    const newTodoListJson = modifyAction(todoList);
    await wait(() => localStorage.setItem(TODO, newTodoListJson), 200);
    return todoItem;
  } catch (e) {
    const message = 'unable to modify Item';
    console.error(message, e);
    throw message;
  }
};

export const addTodo = async (todoItem: Todo, mockError?: boolean) =>
  modifyTodo((todoList) => JSON.stringify([...todoList, todoItem]), { todoItem, mockError });

export const updateTodo = async (todoItem: Partial<Todo>, mockError?: boolean) =>
  modifyTodo(
    (todoList) =>
      JSON.stringify(todoList.map((td) => (td.id === todoItem.id ? { ...td, ...todoItem } : td))),
    { todoItem, mockError },
  );

export const removeTodo = async (todoItem: Partial<Todo>, mockError?: boolean) =>
  modifyTodo((todoList) => JSON.stringify(todoList.filter((td) => td.id !== todoItem.id)), {
    todoItem,
    mockError,
  });
