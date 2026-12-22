=== Controlled forms ===
In a **controlled** input, React state holds the value, and the input always shows that state.

```jsx
import { useState } from "react";

function NameForm() {
  const [name, setName] = useState("");

  return (
    <form onSubmit={(e) => { e.preventDefault(); alert(`Hello, ${name}`); }}>
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
      <p>Preview: {name}</p>
      <button>Submit</button>
    </form>
  );
}
```

## Many fields with one state object
```jsx
function SignupForm() {
  const [form, setForm] = useState({ name: "", email: "", course: "python", agree: false });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  return (
    <form>
      <input name="name" value={form.name} onChange={handleChange} />
      <input name="email" value={form.email} onChange={handleChange} />
      <select name="course" value={form.course} onChange={handleChange}>
        <option value="python">Python</option>
        <option value="java">Java</option>
      </select>
      <label>
        <input type="checkbox" name="agree" checked={form.agree} onChange={handleChange} />
        I agree
      </label>
    </form>
  );
}
```

`[name]: value` is a **computed property name**: it uses the input's `name` attribute as the key.

## Practice
1. Build a controlled input that shows the number of characters typed.
2. Build a sign-up form with 4 fields using one state object.
3. Log the whole form object when it's submitted.

=== Form validation ===
Check the input and show helpful error messages.

```jsx
function LoginForm() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.email.includes("@")) e.email = "Enter a valid email";
    if (form.password.length < 8) e.password = "At least 8 characters";
    return e;
  };

  const handleSubmit = (ev) => {
    ev.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length === 0) alert("Logged in!");
  };

  const set = (field) => (ev) => setForm({ ...form, [field]: ev.target.value });

  return (
    <form onSubmit={handleSubmit} noValidate>
      <input value={form.email} onChange={set("email")} placeholder="Email" />
      {errors.email && <p className="error">{errors.email}</p>}

      <input type="password" value={form.password} onChange={set("password")} placeholder="Password" />
      {errors.password && <p className="error">{errors.password}</p>}

      <button disabled={!form.email || !form.password}>Log in</button>
    </form>
  );
}
```

## Good habits
- Show errors next to the field they belong to.
- Disable the submit button while the form is incomplete, or while it's submitting.
- Check again on the server. Browser checks can be bypassed.

## Practice
1. Add a "confirm password" field and check that it matches.
2. Show errors only after a field loses focus (`onBlur`).
3. Show a password strength message: weak, okay or strong.

=== Styling React apps ===
## 1. Plain CSS files
```jsx
import "./Card.css";
<div className="card">...</div>
```

This is simple, but every class name is global.

## 2. CSS Modules
Name the file `Card.module.css`:

```css
.card { padding: 20px; border-radius: 12px; }
.title { color: seagreen; }
```

```jsx
import styles from "./Card.module.css";
<div className={styles.card}><h3 className={styles.title}>Hi</h3></div>
```

The class names are made unique automatically, so they never clash.

## 3. Inline styles
```jsx
<div style={{ background: liked ? "#ffe3e3" : "white", padding: 16 }}>...</div>
```

Inline styles are good for values that change all the time, like a progress bar's width.

## 4. Conditional classes
```jsx
<button className={`btn ${active ? "btn-active" : ""}`}>Tab</button>
```

## 5. Utility frameworks (for reference)
Tailwind CSS lets you style with ready-made classes: `className="p-4 rounded-xl shadow"`.

## A progress bar
```jsx
function Progress({ value }) {
  return (
    <div className="bar">
      <div className="fill" style={{ width: `${value}%` }} />
    </div>
  );
}
```

## Practice
1. Style your course card with a CSS Module.
2. Build a `Progress` component and animate its width with a CSS `transition`.
3. Build tab buttons that highlight the active tab.

=== Lifting state up ===
When two components need the **same** data, move the state into their closest shared parent, and pass it down as props.

```jsx
function TemperatureInput({ label, value, onChange }) {
  return (
    <label>
      {label}
      <input value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

export default function Converter() {
  const [celsius, setCelsius] = useState("");

  const fahrenheit = celsius === "" ? "" : (parseFloat(celsius) * 9 / 5 + 32).toFixed(1);

  return (
    <div>
      <TemperatureInput label="Celsius" value={celsius} onChange={setCelsius} />
      <TemperatureInput
        label="Fahrenheit"
        value={fahrenheit}
        onChange={(f) => setCelsius(f === "" ? "" : ((parseFloat(f) - 32) * 5 / 9).toFixed(1))}
      />
    </div>
  );
}
```

## The pattern
- The **parent** owns the state.
- The **children** receive the value, plus a callback to change it.
- Data flows **down**, and events flow **up**.

## Derived state
Don't store values you can calculate. Above, `fahrenheit` is calculated from `celsius` on every render.

## Practice
1. Build a parent that holds a "selected course" and passes it to a list and a details panel.
2. Build a shopping cart where `ProductList` adds items and `CartSummary` shows the total.
3. Find a value in one of your projects that should be derived instead of stored.

=== Week 3 practice: to-do app ===
This week's project uses forms, validation, styling and lifted state.

## The component structure
```text
App (owns the tasks state)
 ├── TaskForm   (adds a task)
 ├── FilterBar  (All / Active / Done)
 └── TaskList
      └── TaskItem (toggle, delete)
```

## A sample solution
```jsx
import { useState } from "react";

function TaskForm({ onAdd }) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const submit = (e) => {
    e.preventDefault();
    if (text.trim().length < 3) return setError("Task must be at least 3 characters");
    onAdd(text.trim());
    setText("");
    setError("");
  };
  return (
    <form onSubmit={submit}>
      <input value={text} onChange={(e) => setText(e.target.value)} placeholder="New task" />
      <button>Add</button>
      {error && <p className="error">{error}</p>}
    </form>
  );
}

function TaskItem({ task, onToggle, onDelete }) {
  return (
    <li className={task.done ? "done" : ""}>
      <span onClick={() => onToggle(task.id)}>{task.text}</span>
      <button onClick={() => onDelete(task.id)}>✕</button>
    </li>
  );
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("all");

  const add = (text) => setTasks([...tasks, { id: Date.now(), text, done: false }]);
  const toggle = (id) => setTasks(tasks.map(t => (t.id === id ? { ...t, done: !t.done } : t)));
  const remove = (id) => setTasks(tasks.filter(t => t.id !== id));

  const visible = tasks.filter(t => filter === "all" || (filter === "done" ? t.done : !t.done));

  return (
    <div className="todo">
      <h1>My Tasks ({tasks.filter(t => !t.done).length} left)</h1>
      <TaskForm onAdd={add} />
      <div className="filters">
        {["all", "active", "done"].map(f => (
          <button key={f} className={filter === f ? "active" : ""} onClick={() => setFilter(f)}>{f}</button>
        ))}
      </div>
      <ul>{visible.map(t => <TaskItem key={t.id} task={t} onToggle={toggle} onDelete={remove} />)}</ul>
    </div>
  );
}
```

## Challenges
1. Add a "Clear completed" button.
2. Edit a task by double-clicking it.
3. Add a due date to each task and highlight the overdue ones.

## Week 3 checklist
- I can build controlled forms with validation.
- I can style components in different ways.
- I can lift state up to share data.
