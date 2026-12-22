=== useEffect ===
`useEffect` runs code **after** React has updated the screen. Use it for **side effects**: timers, changing the page title, subscriptions and fetching data.

```jsx
import { useState, useEffect } from "react";

function Timer() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setSeconds(s => s + 1), 1000);
    return () => clearInterval(id);   // cleanup
  }, []);

  return <p>Time on page: {seconds}s</p>;
}
```

## The dependency array
- `[]`: run once, after the first render
- `[a, b]`: run again whenever `a` or `b` changes
- no array: run after **every** render (rarely what you want)

```jsx
useEffect(() => {
  document.title = `${count} new messages`;
}, [count]);
```

## Cleanup
The function you return runs before the effect runs again, and when the component is removed. Use it to clear timers and remove listeners:

```jsx
useEffect(() => {
  const onResize = () => setWidth(window.innerWidth);
  window.addEventListener("resize", onResize);
  return () => window.removeEventListener("resize", onResize);
}, []);
```

> Don't use effects for values you can calculate during rendering. That's derived state, not a side effect.

## Practice
1. Update the page title with a counter's value.
2. Show the window width live as the browser is resized.
3. Build a countdown from 10 that stops at 0.

=== Fetching data ===
A common job for an effect is loading data from an API.

```jsx
import { useState, useEffect } from "react";

function Users() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetch("https://jsonplaceholder.typicode.com/users")
      .then(res => res.json())
      .then(data => setUsers(data));
  }, []);

  return (
    <ul>
      {users.map(u => <li key={u.id}>{u.name}</li>)}
    </ul>
  );
}
```

## Using async/await inside an effect
The effect function itself can't be `async`, so define an async function inside it:

```jsx
useEffect(() => {
  async function load() {
    const res = await fetch("https://jsonplaceholder.typicode.com/posts?_limit=5");
    setPosts(await res.json());
  }
  load();
}, []);
```

## Fetching when a value changes
```jsx
useEffect(() => {
  fetch(`https://jsonplaceholder.typicode.com/users/${userId}`)
    .then(r => r.json())
    .then(setUser);
}, [userId]);
```

## Ignoring old responses
When `userId` changes quickly, ignore the responses that arrive too late:

```jsx
useEffect(() => {
  let active = true;
  fetch(url).then(r => r.json()).then(d => { if (active) setData(d); });
  return () => { active = false; };
}, [url]);
```

## Practice
1. Show the first 10 post titles from JSONPlaceholder.
2. Add a dropdown of user ids that loads the chosen user's details.
3. Show the number of posts that were loaded.

=== Loading and error states ===
Every request has **three** states: loading, error and success. Handle all of them.

```jsx
function Posts() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch("https://jsonplaceholder.typicode.com/posts?_limit=10")
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then(setPosts)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="spinner">Loading posts…</p>;
  if (error) return <p className="error">Something went wrong: {error}</p>;
  if (posts.length === 0) return <p>No posts yet.</p>;

  return <ul>{posts.map(p => <li key={p.id}>{p.title}</li>)}</ul>;
}
```

## Better loading screens
Show **skeleton** placeholders (grey boxes) in place of the content while it loads:

```css
.skeleton { height: 18px; border-radius: 6px; background: linear-gradient(90deg, #eee, #f6f6f6, #eee); background-size: 200% 100%; animation: shimmer 1.2s infinite; }
@keyframes shimmer { to { background-position: -200% 0; } }
```

## A retry button
```jsx
{error && <button onClick={load}>Try again</button>}
```

## Practice
1. Add loading, error and empty states to your posts list.
2. Break the URL on purpose to test the error state.
3. Add a "Try again" button that loads the data again.

=== useRef ===
`useRef` gives you a box whose `.current` value **survives re-renders without causing one**.

## 1. Reaching DOM elements
```jsx
import { useRef } from "react";

function SearchBox() {
  const inputRef = useRef(null);

  return (
    <>
      <input ref={inputRef} placeholder="Search…" />
      <button onClick={() => inputRef.current.focus()}>Focus</button>
    </>
  );
}
```

## 2. Storing a value that isn't shown on screen
```jsx
function Stopwatch() {
  const [time, setTime] = useState(0);
  const intervalRef = useRef(null);

  const start = () => {
    if (intervalRef.current) return;
    intervalRef.current = setInterval(() => setTime(t => t + 1), 1000);
  };
  const stop = () => {
    clearInterval(intervalRef.current);
    intervalRef.current = null;
  };

  return (
    <div>
      <p>{time}s</p>
      <button onClick={start}>Start</button>
      <button onClick={stop}>Stop</button>
      <button onClick={() => { stop(); setTime(0); }}>Reset</button>
    </div>
  );
}
```

## useRef or useState?
- **useState:** changing it redraws the component. Use it for anything shown on screen.
- **useRef:** changing it doesn't redraw anything. Use it for timers, DOM elements and previous values.

## Practice
1. Focus an input automatically when the component appears.
2. Build the stopwatch above.
3. Scroll to the bottom of a list with `ref.current.scrollIntoView()`.

=== Week 4 practice: user directory ===
This week's project uses effects, fetching, the loading and error states, and refs.

## The task
Build a **user directory** that:
1. Loads users from `https://jsonplaceholder.typicode.com/users`
2. Shows loading and error states
3. Has a search box that filters by name, and is focused automatically
4. Shows a details panel when a user is clicked

## A sample solution
```jsx
import { useEffect, useRef, useState } from "react";

export default function Directory() {
  const [users, setUsers] = useState([]);
  const [status, setStatus] = useState("loading");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const searchRef = useRef(null);

  useEffect(() => {
    fetch("https://jsonplaceholder.typicode.com/users")
      .then(r => { if (!r.ok) throw new Error(); return r.json(); })
      .then(data => { setUsers(data); setStatus("ready"); })
      .catch(() => setStatus("error"));
  }, []);

  useEffect(() => {
    if (status === "ready") searchRef.current?.focus();
  }, [status]);

  if (status === "loading") return <p>Loading users…</p>;
  if (status === "error") return <p>Could not load users.</p>;

  const visible = users.filter(u => u.name.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="directory">
      <input ref={searchRef} value={query} onChange={e => setQuery(e.target.value)} placeholder="Search by name" />
      <div className="layout">
        <ul>
          {visible.map(u => (
            <li key={u.id} className={selected?.id === u.id ? "active" : ""} onClick={() => setSelected(u)}>
              {u.name}
            </li>
          ))}
          {visible.length === 0 && <li>No matches</li>}
        </ul>
        {selected && (
          <aside>
            <h2>{selected.name}</h2>
            <p>📧 {selected.email}</p>
            <p>📞 {selected.phone}</p>
            <p>🏢 {selected.company.name}</p>
            <p>📍 {selected.address.city}</p>
          </aside>
        )}
      </div>
    </div>
  );
}
```

## Challenges
1. Load each user's posts when they are selected (`/posts?userId=ID`).
2. Add a sort dropdown: by name or by city.
3. Show skeleton placeholders while loading.

## Week 4 checklist
- I understand `useEffect` and its dependency array.
- I can fetch data and handle the loading and error states.
- I can use `useRef` for DOM elements and values that survive re-renders.
