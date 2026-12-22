=== React Router ===
**React Router** gives your single-page app several pages without reloading the browser.

```bash
npm install react-router-dom
```

```jsx
import { BrowserRouter, Routes, Route, Link, NavLink } from "react-router-dom";

function Home() { return <h1>Home</h1>; }
function Courses() { return <h1>Courses</h1>; }
function NotFound() { return <h1>404 — Page not found</h1>; }

export default function App() {
  return (
    <BrowserRouter>
      <nav>
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/courses">Courses</NavLink>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/courses" element={<Courses />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
```

## Link and NavLink
- `<Link to="/courses">` changes the page **without** a full reload.
- `<NavLink>` adds an `active` class to the link for the current page, which is perfect for menus.

```css
nav a.active { font-weight: 600; color: seagreen; }
```

## Shared layouts
```jsx
<Route element={<Layout />}>
  <Route path="/" element={<Home />} />
  <Route path="/courses" element={<Courses />} />
</Route>
```

Inside `Layout`, render `<Outlet />` where the page content should appear.

## Practice
1. Create Home, About and Contact pages with a navbar.
2. Highlight the active link with `NavLink`.
3. Add a 404 page for unknown URLs.

=== Route parameters and navigation ===
## URL parameters
```jsx
<Route path="/course/:id" element={<CourseDetail />} />
```

```jsx
import { useParams, Link } from "react-router-dom";

const COURSES = [{ id: "1", title: "Python" }, { id: "2", title: "Java" }];

function CourseDetail() {
  const { id } = useParams();
  const course = COURSES.find(c => c.id === id);
  if (!course) return <p>Course not found. <Link to="/courses">Back</Link></p>;
  return <h1>{course.title}</h1>;
}
```

## Linking to a parameter
```jsx
{COURSES.map(c => <Link key={c.id} to={`/course/${c.id}`}>{c.title}</Link>)}
```

## Navigating from code
```jsx
import { useNavigate } from "react-router-dom";

function LoginForm() {
  const navigate = useNavigate();
  const handleSubmit = (e) => {
    e.preventDefault();
    // ... log in
    navigate("/dashboard");
  };
}
```

`navigate(-1)` goes back one page.

## Query strings
```jsx
import { useSearchParams } from "react-router-dom";
const [params, setParams] = useSearchParams();
const q = params.get("q") || "";
// /courses?q=python
```

## Practice
1. Build a course list that links to `/course/:id` detail pages.
2. Add a "Back" button that uses `navigate(-1)`.
3. Save a search box's text in the URL with `useSearchParams`.

=== Context API ===
Passing props through many layers of components is called **prop drilling**. **Context** shares data with any component in the tree, without passing it down by hand.

## 1. Create the context
```jsx
// ThemeContext.jsx
import { createContext, useContext, useState } from "react";

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("light");
  const toggle = () => setTheme(t => (t === "light" ? "dark" : "light"));
  return (
    <ThemeContext.Provider value={{ theme, toggle }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
```

## 2. Wrap your app in the provider
```jsx
<ThemeProvider>
  <App />
</ThemeProvider>
```

## 3. Use it anywhere
```jsx
import { useTheme } from "./ThemeContext";

function ThemeButton() {
  const { theme, toggle } = useTheme();
  return <button onClick={toggle}>{theme === "light" ? "🌙 Dark" : "☀️ Light"}</button>;
}

function Page({ children }) {
  const { theme } = useTheme();
  return <div className={`page ${theme}`}>{children}</div>;
}
```

## When to use context
Use it for data many components need: the theme, the logged-in user, the language or a cart. Use plain props for everything else.

## Practice
1. Build the theme context and toggle the theme from the navbar.
2. Create an `AuthContext` with `user`, `login(name)` and `logout()`.
3. Show "Hi, NAME" in the navbar using the auth context.

=== Custom hooks ===
A **custom hook** is a function whose name starts with `use` and that calls other hooks. Custom hooks let you reuse logic between components.

## useFetch
```jsx
import { useState, useEffect } from "react";

export function useFetch(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(url)
      .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
      .then(d => active && setData(d))
      .catch(e => active && setError(e.message))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [url]);

  return { data, loading, error };
}
```

```jsx
function Posts() {
  const { data, loading, error } = useFetch("https://jsonplaceholder.typicode.com/posts?_limit=5");
  if (loading) return <p>Loading…</p>;
  if (error) return <p>{error}</p>;
  return <ul>{data.map(p => <li key={p.id}>{p.title}</li>)}</ul>;
}
```

## useLocalStorage
```jsx
export function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    const saved = localStorage.getItem(key);
    return saved !== null ? JSON.parse(saved) : initial;
  });
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  return [value, setValue];
}
```

## Rules of hooks
1. Only call hooks at the top level, never inside loops, conditions or nested functions.
2. Only call hooks from components or from other custom hooks.

## Practice
1. Use `useLocalStorage` to save your to-do list.
2. Write `useToggle(initial)`, which returns `[value, toggle]`.
3. Write `useWindowWidth()`.

=== useReducer ===
`useReducer` handles state with many related updates, where `useState` would get messy.

```jsx
import { useReducer } from "react";

const initial = { items: [], total: 0 };

function cartReducer(state, action) {
  switch (action.type) {
    case "add": {
      const items = [...state.items, action.item];
      return { items, total: state.total + action.item.price };
    }
    case "remove": {
      const item = state.items.find(i => i.id === action.id);
      return {
        items: state.items.filter(i => i.id !== action.id),
        total: state.total - (item?.price || 0),
      };
    }
    case "clear":
      return initial;
    default:
      return state;
  }
}

function Cart() {
  const [state, dispatch] = useReducer(cartReducer, initial);

  return (
    <div>
      <button onClick={() => dispatch({ type: "add", item: { id: Date.now(), name: "Course", price: 499 } })}>
        Add course
      </button>
      <button onClick={() => dispatch({ type: "clear" })}>Clear</button>
      <p>{state.items.length} items · ₹{state.total}</p>
    </div>
  );
}
```

## How it works
- The **reducer** is a pure function: `(state, action) => newState`.
- `dispatch(action)` sends an action, which is an object with a `type`.
- All the update logic lives in one place, which makes it easy to test.

## useState or useReducer?
- **useState:** simple, independent values.
- **useReducer:** complex objects, where many actions update the same state.

> `useReducer` together with Context gives you a simple global store for small apps.

## Practice
1. Rewrite the counter with `useReducer`: increment, decrement and reset.
2. Build the to-do list with the actions add, toggle and delete.
3. Combine the cart reducer with a context, so every page can reach the cart.

## Week 5 checklist
- I can build multi-page apps with React Router.
- I can share state with Context.
- I can write custom hooks and use `useReducer`.
