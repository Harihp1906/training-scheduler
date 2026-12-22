=== What is React? ===
Welcome to React for Beginners! This course runs for **6 weeks**, at about **one hour a day, five days a week**. You should already know basic HTML, CSS and JavaScript (see the Web Development course).

## What is React?
React is a JavaScript **library for building user interfaces**. Meta created it in 2013, and today it's used by Instagram, Netflix, Airbnb and thousands of other companies.

## Why React?
- **Components:** you build the UI from small, reusable pieces, like LEGO bricks.
- **Declarative:** you describe *what* the screen should look like for the current data, and React updates the page for you.
- **Fast updates:** React only changes the parts of the page that actually changed.
- **A huge ecosystem:** routing, forms, animation and more.

## Thinking in components
Look at any website and split it into boxes:

```text
App
 ├── Navbar
 ├── CourseList
 │    ├── CourseCard
 │    ├── CourseCard
 │    └── CourseCard
 └── Footer
```

Each box is a component.

## JavaScript you'll need
- arrow functions, template literals and destructuring
- array methods: `map`, `filter` and `find`
- modules: `import` and `export`

## Practice
1. Open a site you use every day and sketch its component tree.
2. Revise `map` and `filter` from the Web course.
3. Make sure Node.js is installed: run `node -v` in a terminal.

=== Setting up a React project ===
## Install Node.js
Download the LTS version from nodejs.org. It includes `npm`.

```bash
node -v
npm -v
```

## Create a project with Vite
```bash
npm create vite@latest my-react-app -- --template react
cd my-react-app
npm install
npm run dev
```

Open the link it prints, usually `http://localhost:5173`.

## The project structure
```text
my-react-app/
  index.html        the one HTML page
  package.json      the dependencies and scripts
  src/
    main.jsx        the entry point: renders <App /> into the page
    App.jsx         the main component
    App.css
```

## main.jsx
```jsx
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
```

## Clean up App.jsx
```jsx
function App() {
  return <h1>Hello, React!</h1>;
}

export default App;
```

Save the file, and the browser updates instantly. This is called **hot reload**.

## Practice
1. Create the project and run it.
2. Change `App.jsx` to show your name and a short message.
3. Install the **React Developer Tools** extension for your browser.

=== JSX ===
**JSX** lets you write HTML-like markup inside JavaScript.

```jsx
function App() {
  const name = "Asha";
  const year = new Date().getFullYear();

  return (
    <div className="card">
      <h1>Hello, {name}!</h1>
      <p>It is {year}. 2 + 2 = {2 + 2}</p>
      <img src="/logo.png" alt="Logo" />
    </div>
  );
}
```

## JSX rules
1. Return **one** parent element. Use a fragment, `<>...</>`, if you don't want an extra `div`.
2. Use `className` instead of `class`, and `htmlFor` instead of `for`.
3. Close every tag: `<img />`, `<br />`, `<input />`.
4. Put JavaScript **expressions** in `{ }`, but not statements such as `if` or `for`.
5. Write attributes in camelCase: `onClick`, `tabIndex`.

## Inline styles
```jsx
<p style={{ color: "seagreen", fontSize: 18 }}>Styled text</p>
```

The outer `{ }` means "JavaScript here", and the inner `{ }` is an object.

## Comments in JSX
```jsx
{/* this is a comment */}
```

## Practice
1. Show your name, your age and your favourite language using variables.
2. Show today's date with `new Date().toDateString()`.
3. Turn an HTML snippet into JSX, fixing `class`, the unclosed tags and the inline style.

=== Components ===
A **component** is a JavaScript function that returns JSX. Its name **must start with a capital letter**.

```jsx
function Header() {
  return (
    <header>
      <h1>Training Scheduler</h1>
    </header>
  );
}

function Footer() {
  return <footer>© 2026</footer>;
}

function App() {
  return (
    <>
      <Header />
      <main>Welcome!</main>
      <Footer />
    </>
  );
}
```

## One component per file
```jsx
// src/components/Header.jsx
export default function Header() {
  return <header><h1>Training Scheduler</h1></header>;
}
```

```jsx
// src/App.jsx
import Header from "./components/Header.jsx";
```

## Nesting and reuse
Components can be used inside other components, and as many times as you like:

```jsx
<CourseCard />
<CourseCard />
<CourseCard />
```

## Practice
1. Create `Header`, `Main` and `Footer` components in separate files.
2. Create a `CourseCard` component and show it three times.
3. Draw your app's component tree.

=== Props ===
**Props** pass data from a parent component to a child, like the arguments of a function.

```jsx
function CourseCard({ title, level, weeks }) {
  return (
    <div className="course-card">
      <h3>{title}</h3>
      <p>{level} · {weeks} weeks</p>
    </div>
  );
}

function App() {
  return (
    <>
      <CourseCard title="Python" level="Beginner" weeks={8} />
      <CourseCard title="Java" level="Intermediate" weeks={10} />
    </>
  );
}
```

## Key points
- Strings can use quotes. Every other value needs `{ }`: `weeks={8}`, `isNew={true}`.
- Props are **read-only**. A component must never change its own props.
- `{ title, level }` in the parameter list is destructuring.

## Default values
```jsx
function Avatar({ name, size = 48 }) { ... }
```

## The children prop
Whatever you put between a component's tags arrives as `children`:

```jsx
function Card({ children }) {
  return <div className="card">{children}</div>;
}

<Card>
  <h3>Any content</h3>
  <p>goes here</p>
</Card>
```

## Practice
1. Make a `ProfileCard` with name, role and photo props, and show three people.
2. Give the photo a default size.
3. Build a `Card` wrapper that uses `children`.

## Week 1 checklist
- I can create and run a React project.
- I can write JSX and components.
- I can pass data with props and `children`.
