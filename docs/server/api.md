---
title: API
layout: doc
slug: api
reviewed: 2026-12-24
---

# API Services

> - One client and one small function per endpoint: nothing else knows a URL
> - Server field names stop here, translated once on the way in and once on the way out
> - The contract lives on the server, so an agent has to be shown it

## Key Insight

An API service is the one part of an app that knows how to talk to the backend: its URLs, field names, headers and errors. Everything above it uses your own words. The server may say `title` while the rest of the app reads `text`, because one function translates.

It is also the only layer whose truth lies outside the repository. An agent can read every file you have and still not know what the server sends. So it guesses, and the guess compiles. The response schema, or one real answer, removes the guess.

## Detailed Description

### Two halves, one direction

In the Elegant templates this layer has two halves:

- **The client**, `src/utils/api.js`, is one function that every request goes through. It owns what requests share: base URL, JSON, the status check, the timeout, retries and credentials. Axios and Angular's `HttpClient` have interceptors for this work. In a `fetch` wrapper it is a few ordinary lines.
- **The endpoints** are one small function per server operation, such as `getTodoApi` at the top of `todo.operations.js`. In Angular they are the methods of `todo.service.ts`. A path is written there and nowhere else.

Only [operations](../state/operations.html) call the endpoints, and the client imports nothing from state, containers or UI. The usual slip is importing the store to read a token. The store loads the operations and the operations load the client, so that import closes a circle. Let the entry file hand the client a `getToken` function instead. With a cookie [session](session.html) on the same origin, there is no token to read.

### Two shapes, theirs and yours

The server's shape changes when the server team decides. Yours changes when you decide. Keep both, and translate in one function per direction. Names, date formats, missing values and wrappers such as `{ items, next }` belong in that function. Filtering, sorting and totals do not. They are [selectors](../state/selectors.html).

The templates reserve the place: `mapTodoData`. In the seven JavaScript and Stencil templates with an API layer, it returns its input unchanged. The Angular service does translate, because it is the only one that calls a real server. The Redux and Redux Toolkit templates keep their todos in memory and have no API layer.

### A type is a claim

`http.get<Todo[]>(url)` compiles whatever the server sends, and so does `const todos: Todo[] = await response.json()`. Types are gone by the time the answer arrives. What matters is where the type came from:

| You have | Do this |
| --- | --- |
| An OpenAPI file | Generate the types, commit them, let CI compare |
| No description, but your own team's server | Write the OpenAPI file first |
| A third party's API | Parse every answer when it arrives |

Generated types catch a rename at build time. A parse catches it in production, and names the field that is missing.

### One kind of error

A caller cannot choose what to do from the string "Something went wrong". Throw one error type that carries the status and the server's own error body, so the layers above can tell these apart:

- **No answer.** Offline, a timeout, or blocked by CORS. Worth another try.
- **401.** The session ended. Refresh once for all waiting requests, repeat each once, then give up.
- **409 or 422.** The user can fix it. The body names the fields and the [form](forms.html) shows them.
- **429, 502, 503, 504.** Temporary.
- **An answer in the wrong shape.** A bug on one of the two sides. Report it, because the user cannot repair it.

If you can choose the error format, RFC 9457 defines one: `application/problem+json`, with a `detail` sentence written for people.

### Retry in one place, and only what is safe

HTTP defines GET, PUT and DELETE as idempotent: sending one twice has the same effect as sending it once. POST is not, and PATCH does not promise it. When a create times out, you do not know whether the server did the work. Repeat it only if the server can recognise a duplicate, by an `Idempotency-Key` header or an id made in the browser.

Then pick one layer. TanStack Query retries a failed query three times by default. Put it on top of a client that does the same, and one failing query becomes sixteen requests. Count the wait as well: three tries of ten seconds is half a minute of skeleton.

### What an agent gets wrong here

Nothing in the repository says what the server does, and the templates make that easy to forget. Seven of them ship with a stand-in written over `localStorage`, and like any mock it agrees with every guess. We ran a copy of the `chota-react-saga` state layer, first on the stand-in and then on a small HTTP server, to see what slips through:

- **Paths.** The stand-in returns `undefined` for a path it does not know. We misspelled the one that saves, and the save counted as a success. The todo appeared, and nothing was stored.
- **Field names.** The server said `title`. The read succeeded, `error` stayed empty, and `text` was `undefined`, which draws a checkbox with no words.
- **PUT.** The stand-in merges, a real PUT replaces. The edit form sends only `id` and `text`, so the server lost `completed` while the screen still showed the todo as done.
- **Ids.** The browser makes them in these templates. If your server assigns its own, keep the one in the answer, or the next update is a 404.

## Code Examples

### Basic Example: the endpoints of one resource

{::nomarkdown}<div class="code-tabs">{:/}

React
```js
// templates/chota-react-saga/src/state/todo/todo.operations.js
// ...
import { mapTodoData, toggleCheckedState } from "./todo.helper";
import fetchApi from "../../utils/api";

export function getTodoApi() {
  return fetchApi('/todos');
}

export function addTodoApi(payload) {
  return fetchApi('/todos', { method: 'POST', body: payload });
}

export function updateTodoApi(payload) {
  return fetchApi('/todos', { method: 'PUT', body: payload });
}

export function deleteTodoApi(payload) {
  return fetchApi('/todos', { method: 'DELETE', body: payload });
}
// ...
```

```js
// templates/chota-react-saga/src/state/todo/todo.helper.js
export const mapTodoData = (todoData) => {
  return todoData;
}
// ...
```

Angular
```ts
// templates/chota-angular-ngrx/src/app/state/todo/todo.service.ts
// ...
@Injectable({ providedIn: 'root' })
export class TodoService {
  constructor(
    @Inject('API_URL') private apiUrl: string,
    private http: HttpClient
  ) {}

  getAllTodos(): Observable<Todo[]> {
    return this.http.get<any[]>(`${this.apiUrl}/todos`).pipe(
      map((todos) =>
        todos.slice(0, 10).map((t) => ({
          id: t.id,
          text: t.title,
          completed: t.completed,
        }))
      )
    );
  }

  createTodo(text: string): Observable<Todo> {
    return this.http
      .post<any>(`${this.apiUrl}/todos`, { title: text, completed: false })
      .pipe(
        map((t) => ({
          id: t.id || Math.floor(Math.random() * 10000) + 1000,
          text: t.title || text,
          completed: false,
        }))
      );
  }

  updateTodo(id: number, text: string): Observable<Todo> {
    return this.http
      .patch<any>(`${this.apiUrl}/todos/${id}`, { title: text })
      .pipe(map((t) => ({ id: t.id, text: t.title || text, completed: t.completed })));
  }

  deleteTodo(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/todos/${id}`);
  }
}
```

{::nomarkdown}</div>{:/}

Zustand, Vue, Lit and Stencil use the same four functions as the React tab, though Zustand keeps them in `todo.slice.js`. Every path and verb of the feature fits on one screen, which makes this a good file to show an agent and a quick one to review.

The Angular service is the better model, with three exceptions. Copy the translation in both directions and the injected base URL. Do not copy `any`, which lets a typo in `t.title` compile. And do not copy the random id. An answer without an id breaks the contract, so it should fail. Leave out the `slice(0, 10)` too: cutting the list is not translation.

### Practical Example: from the stand-in to a real server

This is what it took to move our copy to the HTTP server. Three files changed: the client, the helper and the operations. No component, container or reducer did.

```js
// src/utils/api.js
const BASE_URL = import.meta.env.VITE_API_URL ?? "/api";

export class ApiError extends Error {
  constructor(message, { status, problem, cause } = {}) {
    super(message, { cause });
    this.name = "ApiError";
    this.status = status; // undefined when no answer came
    this.problem = problem; // the server's own error body
  }
}

export default async function fetchApi(path, { method = "GET", body, signal } = {}) {
  let response;
  try {
    response = await fetch(BASE_URL + path, {
      method,
      headers: body && { "Content-Type": "application/json" },
      body: body && JSON.stringify(body),
      signal: AbortSignal.any([signal, AbortSignal.timeout(10_000)].filter(Boolean)),
    });
  } catch (cause) {
    if (signal?.aborted) throw cause; // the caller cancelled, so this is no failure
    throw new ApiError("Cannot reach the server", { cause });
  }
  if (!response.ok) {
    const problem = await response.json().catch(() => undefined);
    const message = problem?.detail ?? `The server answered ${response.status}`;
    throw new ApiError(message, { status: response.status, problem });
  }
  return response;
}
```

```js
// src/state/todo/todo.helper.js (toggleCheckedState stays as it is)
export const mapTodoData = (todoData) =>
  todoData.map(({ id, title, completed }) => ({ id, text: title, completed }));

export const toTodoDto = ({ id, text, completed }) => ({ id, title: text, completed });

// src/state/todo/todo.operations.js
export function addTodoApi(payload) {
  return fetchApi('/todos', { method: 'POST', body: toTodoDto(payload) });
}

export function updateTodoApi(payload) {
  return fetchApi(`/todos/${payload.id}`, { method: 'PATCH', body: toTodoDto(payload) });
}

export function deleteTodoApi(payload) {
  return fetchApi(`/todos/${payload.id}`, { method: 'DELETE' });
}
```

`Dto` (data transfer object) marks the server's shape. The operations needed one more edit. They call `error.toString()`, because the stand-in throws plain strings. A real error then shows the user "ApiError: Cannot reach the server", so read `error.message`.

Prefer the relative `/api`, with a [proxy](proxy.html) behind it. Vite writes every `VITE_` value into the bundle at build time. A full URL therefore ties one build to one environment, and a key placed there is public. An endpoint that can be cancelled takes a `signal` and passes it on. Who cancels, and when, is part of [AJAX](../state/ajax.html).

### Advanced Example: check the answer where it arrives

Use this when you do not control the server. It is the same mapper in TypeScript, for the Stencil template, with Zod 4.

```ts
import { z } from "zod";
import { ApiError } from "../../utils/api";
import { Todo } from "./todo.type";

const TodoDto = z.object({
  id: z.string(),
  title: z.string(),
  completed: z.boolean(),
});

export const mapTodoData = (todoData: unknown): Todo[] => {
  const result = z.array(TodoDto).safeParse(todoData);
  if (!result.success) {
    throw new ApiError("The server sent an unexpected answer", { cause: result.error });
  }
  return result.data.map(({ id, title, completed }) => ({ id, text: title, completed }));
};
```

The word that matters is `unknown`. Today the template's parameter is typed `Todo[]`, which claims that the server already speaks your language. With `unknown`, nothing compiles until something has looked at the answer.

We gave it an answer with `name` in place of `title`. The error's cause pointed at `[0, "title"]`: expected a string, received undefined. Fields the schema does not mention are dropped, so the server can add one without breaking you.

## Context Engineering

For this layer the most useful file may not exist yet. Two short modules show an agent how you call a server. Only the contract shows what the server says back, so put it in the repository or in the prompt.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| The paths of `openapi.yaml` this task calls | Names, types and status codes, from the side that decides them |
| One real answer and one real error, if there is no schema | Shows nulls, envelopes and date formats |
| `src/utils/api.js` | What every request already gets, and whether it is still the stand-in |
| `src/state/todo/todo.operations.js` | Where an endpoint goes and what it is called |
| [`server-api`](/skills/server-api/SKILL.md) skill | The boundary, the error type and the retry rule |

**Leave out** the rest of the OpenAPI file. With two hundred endpoints in view, an agent can pick a neighbour that sounds right, such as `/tasks` for `/todos`. Before you paste a recorded answer, replace names, emails and tokens. Keep the structure, including the nulls, because that is the part the agent needs.

### A rule worth writing down

```markdown
## API layer (src/utils/api.js, <slice>.operations.js)
- Every request goes through fetchApi. No other fetch, axios or client.
- Paths live in the <verb><Name>Api functions. PATCH for a partial change.
- Server field names appear in <slice>.helper.js only: one mapper in, one out.
- Field or status not in openapi.yaml? Stop and ask. Do not guess.
- fetchApi throws ApiError. Endpoints never catch it to return [] or null.
- Retry GET, PUT and DELETE only, and only in src/utils/api.js.
- Fixtures are recorded, or built from openapi.yaml. Never write one by hand.
- src/utils/api.js imports nothing from state/, containers/ or ui/.
- No key or secret in a VITE_ variable.
```

### How to check the result

- **Server words stay in one file.** Take a field name that only the server uses and search for it. In `chota-angular-ngrx`, where that word is `title`:

  ```bash
  grep -rlw "title" src/app --include='*.ts' --exclude='*.spec.ts'
  ```

  This prints one file, `src/app/state/todo/todo.service.ts`. A second file means a rename on the server is now two edits.
- **Types are fresh.** In CI, `npx openapi-typescript openapi.yaml -o src/utils/api.types.ts --check` fails when the committed types no longer match the contract.
- **A broken answer is loud.** Rename one field in a recorded answer and pass it to the mapper. The Zod mapper throws. The plain one returns rows with `undefined`, which means that nothing is checking.
- **A create is sent once.** Stop the server and press Add. The Network panel shows one POST, and the screen shows an error.

## Common Mistakes

### 1. Repairing the name where it is displayed
**Mistake:** The row is blank, so the fix goes into the component that draws the row.

```jsx
// ❌ BAD: the server's vocabulary has reached the screen
<label>{todo.text || todo.title || todo.name}</label>
```

```js
// ✅ GOOD: one translation, in todo.helper.js
export const mapTodoData = (todoData) =>
  todoData.map(({ id, title, completed }) => ({ id, text: title, completed }));
```

**Why it matters:** The symptom shows in this file, so this is the file that gets edited. The label looks right afterwards, but the edit form, the search and the sort still read `text` and get `undefined`. Each of them then grows its own chain of names.

### 2. A mock made from the same guess
**Mistake:** Asking for the endpoint and its test in one go, with no recorded answer.

```js
// ❌ BAD: the code and the fixture repeat one assumption
fetchApi.mockResolvedValue({
  json: async () => [{ id: "1", text: "Buy milk", completed: true }],
});
```

```js
// ✅ GOOD: the fixture is what the server sent, saved from the Network panel
import answer from "./fixtures/todos.get.json";

expect(mapTodoData(answer)).toEqual([
  { id: "1", text: "Buy milk", completed: true },
]);
```

**Why it matters:** The first test can only show that the code agrees with itself. The mocks in the template's `todo.operations.test.js` say `text`, which is right for the stand-in. They would stay green in front of a server that sends `title`.

### 3. A catch that returns an empty list
**Mistake:** Making the endpoint "safe" by giving back a default when it fails.

```js
// ❌ BAD: an outage now looks like an account with no todos
export async function getTodoApi() {
  try {
    const response = await fetchApi("/todos");
    return await response.json();
  } catch (error) {
    console.error(error);
    return [];
  }
}
```

```js
// ✅ GOOD: the operation that calls this has a catch, and knows what to show
export async function getTodoApi() {
  const response = await fetchApi("/todos");
  return response.json();
}
```

**Why it matters:** The operation receives a normal value and dispatches success. No alert appears and no retry starts, because the only code that knew about the failure has thrown the fact away. If a save does this, the user leaves believing that it worked.

### 4. Retrying every request the same way
**Mistake:** One generic retry helper around everything, creates included.

```js
// ❌ BAD: a create whose answer got lost is created again
export const addTodoApi = (todo) =>
  retry(() => fetchApi("/todos", { method: "POST", body: todo }), 3);
```

```js
// ✅ GOOD: in src/utils/api.js, the method and the status decide
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const REPEATABLE = ["GET", "PUT", "DELETE"];
const TEMPORARY = [undefined, 429, 502, 503, 504]; // undefined: no answer came

export async function requestWithRetry(path, options = {}, attempts = 3) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await fetchApi(path, options);
    } catch (error) {
      const canRepeat =
        error instanceof ApiError &&
        REPEATABLE.includes(options.method ?? "GET") &&
        TEMPORARY.includes(error.status);
      if (!canRepeat || attempt === attempts) throw error;
      await wait(Math.random() * 2 ** attempt * 250);
    }
  }
}
```

Endpoints then call `requestWithRetry` in place of `fetchApi`.

**Why it matters:** A timeout says that no answer came. It does not say that nothing happened. In front of a server that always answered 503, this version sent a GET three times and a POST once. A 422 also went out once, since the same body would be refused again. The random wait stops every browser from returning in the same moment.

## Quick Quiz

{% include quiz.html id="api-1"
   question="You connect the app to a real server. The list has the right number of rows, but every row is blank and there is no error. Where does the fix belong?"
   options="A|In the row component, which should fall back to the other field name;;B|In the function that maps the server's answer to your own shape;;C|In the reducer, by renaming the field when it stores the list;;D|In the selector that feeds the list"
   correct="B"
   explanation="The rows exist, so the request worked and only a name differs. Translate it where the answer arrives, and every reader above gets the field it expects. In the reducer, the store would have to know the server's words. In the row, only the row is repaired." %}

{% include quiz.html id="api-2"
   question="An agent has to add a call to an endpoint that no code uses yet. What helps it most?"
   options="A|The component that will show the data;;B|The complete OpenAPI file, so that it can choose the best endpoint;;C|A test for a similar endpoint;;D|The schema of that one endpoint, with its errors"
   correct="D"
   explanation="Field names and status codes are decided on the server and cannot be worked out from your code. The complete file adds endpoints that only sound right. The component shows what you would like to receive, not what you will." %}

{% include quiz.html id="api-3"
   question="A POST that creates an order times out after ten seconds. The server knows nothing about idempotency keys. What should the client do?"
   options="A|Report that the result is unknown and let the user check before trying again;;B|Send it again, because a timeout means the server did nothing;;C|Send it again as a PUT"
   correct="A"
   explanation="The order may exist, because only the answer is known to be missing. A silent repeat can create a second one. Changing the verb does not teach the server to recognise a duplicate." %}

{% include quiz.html id="api-4"
   question="An agent wrote an endpoint, a mock answer and a test in one step. The test passes. What do you know now?"
   options="A|That the endpoint works against the server;;B|That the field names are right, since the test compares them one by one;;C|That the code agrees with the mock"
   correct="C"
   explanation="The code and the mock come from the same assumption, so they cannot disagree. A recorded answer, or a fixture built from the contract, brings in the one party that can: the server." %}

{% include quiz.html id="api-5"
   question="The code says <code>http.get&lt;Todo[]&gt;('/todos')</code>. One day the server renames <code>text</code> to <code>title</code>. What happens in production?"
   options="A|The build fails;;B|The call succeeds and <code>text</code> is undefined;;C|The call throws a type error, because the answer does not match <code>Todo</code>;;D|TypeScript converts the field"
   correct="B"
   explanation="The type argument is a promise you made to the compiler, and nothing checks it at run time. Generated types would show the rename at the next build. A parse would turn it into an error that names the field." %}

## References

- [OpenAPI Specification 3.2.1](https://spec.openapis.org/oas/latest.html), OpenAPI Initiative, September 2026: the contract file itself
- [HTTP Semantics, idempotent methods](https://www.rfc-editor.org/rfc/rfc9110.html#name-idempotent-methods), RFC 9110: what a client may repeat on its own
- [Problem Details for HTTP APIs](https://www.rfc-editor.org/rfc/rfc9457.html), RFC 9457: a standard error body
- [The Idempotency-Key HTTP Header Field](https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/), IETF draft, November 2026: still a draft, so check that your server supports it
- [openapi-typescript](https://openapi-ts.dev/cli): types from an OpenAPI file, and the `--check` flag
- [Redux FAQ: the store in non-component files](https://redux.js.org/faq/code-structure#how-can-i-use-the-redux-store-in-non-component-files): how to give the client a token without a circular import
- [AJAX](../state/ajax.html): what the store does while the answer is on its way
- [Proxy](proxy.html): why the browser should see one origin
