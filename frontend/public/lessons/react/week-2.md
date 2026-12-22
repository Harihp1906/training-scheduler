=== Handling events ===
React events look like HTML events, but they're written in camelCase and you pass them a **function**.

```jsx
function App() {
  function handleClick() {
    alert("Button clicked!");
  }

  return <button onClick={handleClick}>Click me</button>;
}
```

> Pass the function itself, `onClick={handleClick}`. Writing `onClick={handleClick()}` calls it straight away, while the page renders.

## Passing arguments
```jsx
<button onClick={() => greet("Asha")}>Greet Asha</button>
```

## The event object
```jsx
function Search() {
  const handleChange = (e) => console.log(e.target.value);
  return <input onChange={handleChange} placeholder="Search..." />;
}
```

## Common events
`onClick`, `onChange`, `onSubmit`, `onMouseEnter`, `onKeyDown`, `onFocus`, `onBlur`

## Preventing the default action
```jsx
<form onSubmit={(e) => { e.preventDefault(); console.log("submitted"); }}>
```

## Practice
1. Make a button that logs a message when it's clicked.
2. Log every key the user types into an input.
3. Make a link that shows an alert instead of navigating.

=== State with useState ===
**State** is data that changes over time. When state changes, React redraws the component.

```jsx
import { useState } from "react";

function Counter() {
  const [count, setCount] = useState(0);

  return (
    <div>
      <p>You clicked {count} times</p>
      <button onClick={() => setCount(count + 1)}>+1</button>
      <button onClick={() => setCount(0)}>Reset</button>
    </div>
  );
}
```

## How it works
- `useState(0)` creates a state value that starts at `0`.
- It returns `[currentValue, setterFunction]`.
- Calling the setter updates the value **and** redraws the component.

## Why not use a normal variable?
A normal variable is reset every time the component renders, and changing it doesn't update the screen.

## Updating based on the previous value
```jsx
setCount(prev => prev + 1);
```

## Objects and arrays: copy, don't change them
```jsx
const [user, setUser] = useState({ name: "Asha", age: 21 });
setUser({ ...user, age: 22 });

const [items, setItems] = useState([]);
setItems([...items, "new item"]);
setItems(items.filter(i => i !== "old"));
```

## Practice
1. Build a counter with +, − and reset buttons.
2. Build a "show / hide password" toggle with a boolean state.
3. Keep a list of names in state and add a name with a button.

=== Conditional rendering ===
Show different UI depending on the state.

## if with an early return
```jsx
function Greeting({ isLoggedIn }) {
  if (!isLoggedIn) return <p>Please sign in.</p>;
  return <p>Welcome back!</p>;
}
```

## The ternary operator
```jsx
<p>{isLoggedIn ? "Welcome back!" : "Please sign in."}</p>
```

## && (show something, or nothing)
```jsx
{cart.length > 0 && <span className="badge">{cart.length}</span>}
```

> Be careful with numbers: `{count && <p>...</p>}` shows `0` when count is 0. Write `{count > 0 && ...}` instead.

## Toggling content
```jsx
function FAQ() {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button onClick={() => setOpen(!open)}>
        What is React? {open ? "▲" : "▼"}
      </button>
      {open && <p>React is a library for building user interfaces.</p>}
    </div>
  );
}
```

## Conditional classes
```jsx
<li className={done ? "task done" : "task"}>{text}</li>
```

## Practice
1. Build an FAQ with 3 questions that each open and close.
2. Show "Out of stock" when the quantity is 0.
3. Build a dark-mode toggle that changes a class on a wrapper `div`.

=== Lists and keys ===
Use `map()` to turn an array of data into a list of elements.

```jsx
const courses = [
  { id: 1, title: "Python", weeks: 8 },
  { id: 2, title: "Java", weeks: 10 },
  { id: 3, title: "SQL", weeks: 5 },
];

function CourseList() {
  return (
    <ul>
      {courses.map(course => (
        <li key={course.id}>
          {course.title} — {course.weeks} weeks
        </li>
      ))}
    </ul>
  );
}
```

## Keys
- Every item in a list needs a `key` that is **unique among its siblings**.
- Use an id from your data. Avoid using the array index when items can be added, removed or reordered.
- Keys help React work out which item changed.

## Filtering before mapping
```jsx
{courses
  .filter(c => c.weeks <= 8)
  .map(c => <CourseCard key={c.id} {...c} />)}
```

`{...c}` passes every property of `c` as a separate prop.

## An empty state
```jsx
{courses.length === 0 ? <p>No courses found.</p> : <ul>...</ul>}
```

## Practice
1. Render a list of 5 students from an array of objects.
2. Add a search input that filters the list as you type.
3. Show "No results" when nothing matches.

=== Week 2 practice: like counter cards ===
This week's project uses events, state, conditional rendering and lists.

## The task
Build a **course gallery**:
- Show cards from an array of courses.
- Each card has a ❤️ button that toggles "liked" and shows a like count.
- A header shows "You liked N courses".
- A "Show liked only" checkbox filters the cards.

## A sample solution
```jsx
import { useState } from "react";

const COURSES = [
  { id: 1, title: "Python", level: "Beginner" },
  { id: 2, title: "Java", level: "Intermediate" },
  { id: 3, title: "React", level: "Intermediate" },
  { id: 4, title: "SQL", level: "Beginner" },
];

function CourseCard({ course, liked, onToggle }) {
  return (
    <div className={`card ${liked ? "liked" : ""}`}>
      <h3>{course.title}</h3>
      <p>{course.level}</p>
      <button onClick={() => onToggle(course.id)}>{liked ? "❤️ Liked" : "🤍 Like"}</button>
    </div>
  );
}

export default function App() {
  const [likedIds, setLikedIds] = useState([]);
  const [onlyLiked, setOnlyLiked] = useState(false);

  const toggle = (id) =>
    setLikedIds(ids => (ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id]));

  const visible = onlyLiked ? COURSES.filter(c => likedIds.includes(c.id)) : COURSES;

  return (
    <div>
      <h1>You liked {likedIds.length} courses</h1>
      <label>
        <input type="checkbox" checked={onlyLiked} onChange={e => setOnlyLiked(e.target.checked)} />
        Show liked only
      </label>
      <div className="grid">
        {visible.length === 0 && <p>No liked courses yet.</p>}
        {visible.map(c => (
          <CourseCard key={c.id} course={c} liked={likedIds.includes(c.id)} onToggle={toggle} />
        ))}
      </div>
    </div>
  );
}
```

Notice that the **state lives in the parent** (`App`). The child gets the data and a function as props.

## Challenges
1. Add a level filter dropdown.
2. Sort the cards so the liked ones come first.
3. Add a small bounce animation when a card is liked, using CSS.

## Week 2 checklist
- I can handle events.
- I can use `useState` correctly, including with arrays and objects.
- I can render lists with keys, and show content conditionally.
