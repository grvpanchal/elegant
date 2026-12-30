---
title: Forms
layout: doc
slug: forms
reviewed: 2026-12-24
---

# Forms

> - The user, the form and the server share one set of field names
> - The browser checks to help the user, the server checks to protect the data
> - Show an agent what a refusal looks like, or its form can only say "something went wrong"

## Key Insight

A form is a contract between the user, the browser and the server: which fields exist, which values are allowed, and how each mistake is reported. The fields are the easy part. The part that breaks is the answer. When the server says no, it has to say which field, in a name the form recognises, and the form has to keep everything the user typed.

The browser's own checks are a courtesy, because a request can be sent without your form. So the rules live on the server, and a finished form is one that shows a server refusal next to the right field.

## Detailed Description

HTML already collects fields, checks simple rules and sends the result. A form in an app also stays on the page to hear the answer, and that is where most of the design work is.

### Where the boundary sits

- **The form** is a [molecule](../ui/molecule.html) in `src/ui/molecules/`. It owns the labels, the fields and the place where each error appears. It reports one event, such as `onBook(formData)`, and it never fetches.
- **The [container](container.html)** sends the request through the [API](api.html) layer. It knows which answer came back, and passes `isLoading` and `errors` down.
- **The server** owns the rules and the data. It cannot tell whether your form was used at all.

### The names are the contract

The browser builds a submission from the `name` of each control. A control without one is left out, and nothing warns you. A disabled control is left out too, and so is a checkbox that nobody ticked. The rest arrives as text or files, so a number input sends `"3"`.

Use the same word in the `name` attribute, in the server's schema and in the error response. A server error then finds its field without a mapping table in between.

### Who holds the value while the user types

React lets you choose. The DOM can hold the value, and you read the whole form once, on submit. Or you control the input with `value` and `onChange`, and every keystroke goes through state.

Control a field when something else must react while the user types: a live total, a character count, a field that appears. `AddTodoForm` controls its input because pressing Edit loads a todo into it. For a form that is filled in and sent, the DOM is enough. Choose [per field](/blog/controlled-vs-uncontrolled-inputs.html), not per app.

### Two checks, two reasons

The client's check saves the user a round trip. The server's check protects the data, and it is the only one that cannot be skipped. Write the rules once, in a schema that both sides can import.

`required` and `type="email"` give you a first check for free. Add `noValidate` only when you draw your own messages in place of the browser's.

Some rules only the server knows: the evening is full, the name is taken. You may ask early, while the user types, but the answer can be out of date by the time they submit. The database decides, at the moment it saves.

For the timing, check on submit, then recheck a field that has an error while the user corrects it. React Hook Form does this by default. GOV.UK tells its teams not to validate when the user leaves a field.

### Four answers to plan for

| Answer | What the form does |
| --- | --- |
| Waiting | Disables the button and says so in its text |
| Refused, `422` | Puts each message beside its field and moves focus to the first |
| Unknown: a `500`, a timeout, offline | Shows one message with `role="alert"` and keeps every value |
| Saved | Leaves the page, or clears the fields and says what was saved |

The third row is the one people forget. After a timeout the server may have saved the booking, so "it failed" is a guess. Say that you could not confirm it, and make a second try safe.

Any shape works for the refusal if everybody uses the same one. The examples below send `{ errors: { field: [message] } }`. If your API has no convention yet, RFC 9457 describes a standard one.

### Before the JavaScript arrives

A `<form>` with no `method` sends a GET request to the current page, with every value in the URL. On a server-rendered page that is what happens when somebody submits before your handler is attached. A password then sits in the browser history and in the server's log. Write `method="post"` on every form that is not a search.

A Server Function passed to React's `action` prop goes further: the form works before its JavaScript loads. All the templates but `shadcn-next-zustand` draw everything in the browser, so until the bundle runs there is no form to submit. In that one the form is in the HTML, but its handler still has to wait for the bundle.

### Long forms

- **Steps.** A step that has been unmounted is no longer in `FormData`. Keep one draft in state above the steps, check each step as the user leaves it, and let the server check the whole.
- **Libraries.** Three fields need none. Repeating rows and rules across fields are where React Hook Form, or Angular's own forms, earn their place. A library manages fields. The four answers are still yours.

### What an agent gets wrong here

Ask for "a booking form" and you get half a contract that looks complete: a state variable per field, an email regex, a `fetch`, and `if (!response.ok) throw new Error("Something went wrong")`. The server said the date is full. The user reads "Something went wrong" and has nothing to correct.

Nobody showed the agent a refusal, so it wrote against the one thing every response has, `response.ok`. The same gap produces rules in two places, a regex in the component and another on the server. They agree on the day they are written.

## Code Examples

### Basic Example: one submit, there and back

The form in `chota-react-saga` sends one line of text. Follow it through three files.

```jsx
// templates/chota-react-saga/src/ui/molecules/AddTodoForm/AddTodoForm.component.jsx
// ...
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!inputValue.trim()) {
            return;
          }
          if(todoValue) {
            onTodoUpdate(inputValue);
          } else {
            onTodoAdd(inputValue);
          }
          setInputValue('');
        }}
      >
        <div className="grouped">
          <Input className="" value={inputValue} disabled={isLoading} placeholder={placeholder} onChange={handleChange} />
```

```js
// templates/chota-react-saga/src/state/todo/todo.operations.js
// ...
export function* addTodos(action) {
  try {
    const payload = { ...action.payload, id: window.crypto.randomUUID() };
    yield call(addTodoApi, payload);
    yield put(createTodoSuccess(payload));
  } catch (error) {
    yield put(createTodoError(error.toString()));
  }
}
```

```jsx
// templates/chota-react-saga/src/ui/organisms/TodoList/TodoList.component.jsx
// ...
      {todoData.error ? (
        <Alert
          variant={"error"}
          show={!!todoData.error}
          message={todoData.error}
        />
      ) : null}
```

The form reports, the saga sends, and the answer comes back as state. Copy that shape. Then look at what a single field lets it leave out:

- **No name.** `Input` is given no `name`, so `new FormData(form)` is empty here. The text travels as an argument instead.
- **No field in the error.** `todoData.error` is one string above the form.
- **No second try.** If the request fails, the alert appears and the text is gone.
- **No focus.** The input is disabled while it waits, so the cursor leaves it, and the next todo needs a click first.

### Practical Example: a refusal that names its field

Three fields, and a rule that only the server can check: the evening may be full.

```jsx
// BookingForm.component.jsx: draws fields and errors, reports a submit
import { useEffect, useRef } from "react";

export function Field({ label, name, errors, ...inputProps }) {
  const errorId = `${name}-error`;
  return (
    <div>
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        aria-invalid={errors ? true : undefined}
        aria-describedby={errors ? errorId : undefined}
        {...inputProps}
      />
      {errors && <p id={errorId}>{errors[0]}</p>}
    </div>
  );
}

export default function BookingForm({ errors = {}, isLoading = false, onBook }) {
  const form = useRef(null);

  // After a refusal, start the user at the first field to correct.
  useEffect(() => {
    form.current.elements[Object.keys(errors)[0]]?.focus();
  }, [errors]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onBook(new FormData(e.currentTarget));
  };

  return (
    <form ref={form} method="post" onSubmit={handleSubmit}>
      <Field label="Email" name="email" type="email" autoComplete="email" required errors={errors.email} />
      <Field label="Date" name="date" type="date" required errors={errors.date} />
      <Field label="Guests" name="guests" type="number" required errors={errors.guests} />
      <button type="submit" disabled={isLoading}>{isLoading ? "Booking…" : "Book"}</button>
    </form>
  );
}
```

```js
// booking.schema.js: the rules, once (Zod 4)
import { z } from "zod";

export const bookingSchema = z.object({
  email: z.email("Enter an email address, like name@example.com"),
  date: z.iso.date("Choose a date"),
  guests: z.coerce
    .number("Enter a number")
    .int("Enter a whole number")
    .min(1, "Book for at least 1 guest")
    .max(8, "We seat up to 8 guests"),
});
```

```js
// api/bookings.js: for any server that speaks Request and Response
import { z } from "zod";
import { bookingSchema } from "../booking.schema.js";
import { bookings } from "../db.js";

export async function POST(request) {
  const input = Object.fromEntries(await request.formData());
  const result = bookingSchema.safeParse(input);
  if (!result.success) {
    const { fieldErrors } = z.flattenError(result.error);
    return Response.json({ errors: fieldErrors }, { status: 422 });
  }

  const booking = await bookings.create(result.data); // null when the evening is full
  if (!booking) {
    return Response.json({ errors: { date: ["That evening is full"] } }, { status: 422 });
  }
  return Response.json(booking, { status: 201 });
}
```

```js
// createBooking.js: turns every response into one of three answers
export async function createBooking(formData) {
  try {
    const response = await fetch("/api/bookings", {
      method: "POST",
      body: formData,
      signal: AbortSignal.timeout(10_000),
    });
    if (response.ok) return { booking: await response.json() };
    if (response.status === 422) return await response.json(); // { errors }
  } catch {
    // Offline, timed out or not JSON. The booking may still have been saved.
  }
  return { message: "We could not confirm your booking. Please try again." };
}
```

The container keeps `errors`, `message` and `isLoading` in state and draws `message` in a `role="alert"` above the form. The word `date` now appears in the input, the schema and the refusal, and the focus call finds the field by the same word. Keep the schema in field order, and the first error is also the first field on the page. A safe second try needs [mistake 4](#4-trusting-the-button-to-stop-duplicates).

### Advanced Example: the same contract as a Server Function

With React 19 and a framework such as Next.js, you no longer write the request. The names, the schema and the refusal stay. Imports and the focus effect are left out here.

```jsx
// app/bookings/actions.js
"use server";

export async function book(previousState, formData) {
  const { email, date, guests } = Object.fromEntries(formData);
  const values = { email, date, guests };

  const result = bookingSchema.safeParse(values);
  if (!result.success) {
    return { values, errors: z.flattenError(result.error).fieldErrors };
  }

  const booking = await bookings.create(result.data);
  if (!booking) return { values, errors: { date: ["That evening is full"] } };
  redirect(`/bookings/${booking.id}`);
}
```

```jsx
// app/bookings/BookingForm.jsx
"use client";

const start = { values: {}, errors: {} };

export default function BookingForm() {
  const [{ values, errors }, formAction, isPending] = useActionState(book, start);
  return (
    <form action={formAction}>
      <Field label="Email" name="email" type="email" defaultValue={values.email} errors={errors.email} />
      <Field label="Date" name="date" type="date" defaultValue={values.date} errors={errors.date} />
      <Field label="Guests" name="guests" type="number" defaultValue={values.guests} errors={errors.guests} />
      <button type="submit" disabled={isPending}>{isPending ? "Booking…" : "Book"}</button>
    </form>
  );
}
```

Two things to know before you accept this from an agent:

- **The values go back on purpose.** React resets the fields when the function returns, even when it returns errors. Each field takes its old value as `defaultValue`. Never send a password back this way.
- **`book` is a public endpoint.** Anyone can call it with a POST request, whatever page it was written for. If only some users may book, check that inside the function. See [Authentication](authentication.html).

## Context Engineering

The form is on screen, so that half gets described in every prompt. The other half, what the server accepts and how it refuses, is what you have to add.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| The input schema | Names, types and limits, in the words the server uses |
| One real `422` body | The shape of a refusal. Nothing in the form reveals it |
| `src/ui/molecules/AddTodoForm/` and `src/ui/atoms/Input/` | How a form reports, and which attributes reach the real input |
| The rules only the server knows, in one sentence each | "An evening can be full" needs a place on the page |
| [`server-forms`](/skills/server-forms/SKILL.md) skill | The four answers and the checks |

**Leave out** the database model. Shown a table with `role`, `status` and `createdBy`, an agent tends to offer them as inputs or accept them from the request. The input schema is the subset a user may set, and that is the whole point of having one.

### A rule worth writing down

```markdown
## Forms
- Every control has a label and a name. The name is the key in the server's schema.
- A form with several fields reports FormData to its container. No fetch, dispatch or navigation inside it.
- method="post" on every form that is not a search.
- The server parses with the schema and saves only the parsed result.
- Invalid input answers 422 with { errors: { field: [message] } }.
- On 422: message beside the field, aria-invalid, aria-describedby, focus on the first.
- On any other failure: one role="alert" message. The fields keep their values.
- While waiting, disable the submit button, not the fields.
- A form that creates something sends a submissionId, unique in the database.
```

### How to check the result

- **Names.** List the one-line controls that have none:

  ```bash
  grep -rnE "<(Input|input|select|textarea)\b.*/>" src \
    --include='*.jsx' --exclude='*.test.*' | grep -v "name="
  ```

  In `chota-react-saga` this prints two lines: the `Input` atom, which passes on any name it is given, and `AddTodoForm`, which gives it none. A new form adds no line.

- **Both sides agree.** In a test, `[...new FormData(form).keys()]` equals `Object.keys(bookingSchema.shape)`.
- **The server on its own.** Send `curl -i -F email=nope -F guests=99` to the endpoint. The one above answers `422` and names `email`, `date` and `guests`. A `200` or a `500` means the only check is in the browser.
- **A failure on purpose.** Set the DevTools Network panel to Offline and submit. The text must still be there, next to a message. `chota-react-saga` stores its todos in `localStorage`, so with the app open, set the `todo` key to `{` instead. It fails this check today.

## Common Mistakes

### 1. A state variable for every field
**Mistake:** Copying the controlled input from a tutorial once per field, and listing the fields again in the payload.

```jsx
// ❌ BAD: three lists of the same fields, and they already disagree
const [email, setEmail] = useState("");
const [date, setDate] = useState("");
const [notes, setNotes] = useState("");

const handleSubmit = (e) => {
  e.preventDefault();
  onBook({ email, date });
};
```

```jsx
// ✅ GOOD: the fields are listed once, in the markup
const handleSubmit = (e) => {
  e.preventDefault();
  onBook(new FormData(e.currentTarget));
};
```

**Why it matters:** `notes` is typed, kept in state and never sent. The field is optional, so the server does not complain, and the screen looks right. Every new field repeats the risk.

### 2. An action that wipes the form it refuses
**Mistake:** Moving a form to React 19's `action` and returning only the errors.

```jsx
// ❌ BAD: React resets the fields after this return
if (!result.success) {
  return { errors: z.flattenError(result.error).fieldErrors };
}
```

```jsx
// ✅ GOOD: the values go back, and each field reads its own
if (!result.success) {
  return { values, errors: z.flattenError(result.error).fieldErrors };
}
// ...
<Field label="Email" name="email" defaultValue={values.email} errors={errors.email} />
```

**Why it matters:** One wrong digit empties the whole form, and the message now sits beside a blank field. The old `onSubmit` version did not do this, so nobody thinks to test for it. Submit one bad value and count the fields that survive.

### 3. Saving whatever arrived
**Mistake:** Passing the submitted object to the database because it already has the right shape.

```js
// ❌ BAD: the request chooses the columns, and the user
const input = Object.fromEntries(await request.formData());
await db.users.update(input.id, input);
```

```js
// ✅ GOOD: the session says who, the schema says what
const user = await requireUser(request);
const input = Object.fromEntries(await request.formData());
const result = profileSchema.safeParse(input);
// ... answer 422 if it failed
await db.users.update(user.id, result.data);
```

**Why it matters:** Add `-F role=admin` to the request and the first version saves it. A hidden input is as easy to change as a visible one, so an id or a price in the form is a suggestion. `z.object` drops the keys it does not know.

### 4. Trusting the button to stop duplicates
**Mistake:** Treating `disabled={isLoading}` as the guarantee that one booking is made.

```jsx
// ❌ BAD: stops a second click, not a second request
<button type="submit" disabled={isLoading}>Book</button>
```

```jsx
// ✅ GOOD: the form carries an id that the database accepts once
const [submissionId] = useState(() => crypto.randomUUID());
// ...
<input type="hidden" name="submissionId" value={submissionId} />
<button type="submit" disabled={isLoading}>Book</button>
```

**Why it matters:** The request times out, the user tries again as you asked, and the first one had been saved. Add `submissionId` to the schema, or `z.object` drops it. With a unique constraint on it, the server can return the earlier booking. Look for it before checking for space. Keep the disabled button too, because it shows that something is happening. If the form stays open for another booking, it needs a new id.

## Quick Quiz

{% include quiz.html id="forms-1"
   question="A user fills in the new &quot;Phone&quot; field, but the server receives every field except that one. What do you check first?"
   options="A|Whether the server's body size limit is too small;;B|Whether the control has a <code>name</code>;;C|Whether the field is controlled by React state"
   correct="B"
   explanation="The browser skips a control that has no name and gives no warning. A size limit would reject the whole request, and a controlled field is sent like any other." %}

{% include quiz.html id="forms-2"
   question="A form has ten fields. They are filled in, sent once, and nothing on the page reacts while the user types. How should React hold the values?"
   options="A|One <code>useState</code> per field, so that React is the source of truth;;B|One slice in the global store for the whole form;;C|One <code>useReducer</code> in the container, with an action per field;;D|It need not: read <code>FormData</code> on submit"
   correct="D"
   explanation="State on every keystroke pays off when something reads it on every keystroke. Here nothing does, and each extra copy of the field list is one more place to forget a field." %}

{% include quiz.html id="forms-3"
   question="The request times out after ten seconds. What should the form do?"
   options="A|Keep the values, say that it could not confirm, and make a second try safe;;B|Say that saving failed and clear the fields, so that the user can start again;;C|Send the same request again until one of them succeeds"
   correct="A"
   explanation="The server may have finished the work, so the form does not know the outcome. A retry is safe only when the server can recognise the same submission." %}

{% include quiz.html id="forms-4"
   question="An agent keeps writing forms that answer every refusal with &quot;Something went wrong&quot;. Which addition to its context helps most?"
   options="A|The database model behind the form, with every column;;B|A screenshot of the finished form with its error styles;;C|A real <code>422</code> response from the endpoint;;D|A rule that says &quot;handle all errors properly&quot;"
   correct="C"
   explanation="The agent cannot put a message beside a field until it knows how the server names that field. The model invites extra inputs, and the general rule can be met by any catch block." %}

{% include quiz.html id="forms-5"
   question="An agent reports that a sign-up form is now validated. Which check tells you the most?"
   options="A|Typing a bad address and seeing the message appear;;B|Sending bad values with <code>curl</code> and reading the status;;C|Submitting the empty form and seeing every field marked"
   correct="B"
   explanation="The first check passes even when the server accepts anything. A request sent without the form shows whether the rule is where it cannot be skipped." %}

## References

- [Constructing the entry list](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#constructing-the-form-data-set), HTML Standard: which controls are sent, and which are skipped
- [`<form>`](https://react.dev/reference/react-dom/components/form), React documentation: actions, the reset, and keeping values
- [How to create forms with Server Actions](https://nextjs.org/docs/app/guides/forms), Next.js documentation, updated December 2026
- [Recover from validation errors](https://design-system.service.gov.uk/patterns/validation/), GOV.UK Design System: when to check, and what to say
- [RFC 9457: Problem Details for HTTP APIs](https://www.rfc-editor.org/rfc/rfc9457), IETF: a standard error body, with a validation example
- [Mass Assignment](https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet.html), OWASP Cheat Sheet Series
- [Molecule](../ui/molecule.html): how the parts of a form are wired together
- [Session](session.html): the cookie that comes with every submit, and CSRF
