=== localStorage ===
`localStorage` saves data in the browser. The data is still there after a page refresh, and even after the browser is closed.

```js
localStorage.setItem("username", "Asha");
const name = localStorage.getItem("username");   // "Asha"
localStorage.removeItem("username");
localStorage.clear();
```

## Storing objects and arrays
`localStorage` can only store text, so use JSON:

```js
const tasks = [{ text: "Study", done: false }];
localStorage.setItem("tasks", JSON.stringify(tasks));

const saved = JSON.parse(localStorage.getItem("tasks")) || [];
```

## Saving the to-do app
Add two lines to last week's app:

```js
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

function save() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}
// call save() inside render()
```

## Remembering dark mode
```js
const btn = document.querySelector("#themeBtn");
if (localStorage.getItem("theme") === "dark") document.body.classList.add("dark");

btn.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  localStorage.setItem("theme", document.body.classList.contains("dark") ? "dark" : "light");
});
```

> Never store passwords or other secrets in `localStorage`. Any script on the page can read it.

## Practice
1. Make your to-do app save its tasks.
2. Remember the user's theme choice.
3. Count how many times the user has visited the page.

=== Fetching data from APIs ===
An **API** sends data, usually as JSON. `fetch()` loads data from an API.

```js
async function loadUsers() {
  try {
    const res = await fetch("https://jsonplaceholder.typicode.com/users");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const users = await res.json();

    const list = document.querySelector("#users");
    users.forEach(u => {
      const li = document.createElement("li");
      li.textContent = `${u.name} (${u.email})`;
      list.appendChild(li);
    });
  } catch (err) {
    console.error("Could not load users:", err.message);
  }
}

loadUsers();
```

## Promises and async/await
- `fetch()` returns a **Promise**: a value that arrives later.
- `await` waits for the Promise. It only works inside an `async` function.
- Always handle errors with `try/catch`.

## Showing a loading state
```js
status.textContent = "Loading...";
const data = await (await fetch(url)).json();
status.textContent = "";
```

## Sending data with POST
```js
await fetch("https://jsonplaceholder.typicode.com/posts", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ title: "Hello", body: "My first post" }),
});
```

## Practice
1. Load posts from the JSONPlaceholder API and show the first 10 titles.
2. Add a "Loading..." message and an error message.
3. Add a search box that filters the loaded posts as the user types.

=== Final project part 1: plan ===
For the last few days you'll build and publish a complete website: a **personal portfolio with a project gallery and a contact form**.

## The requirements
1. **Home/hero:** your name, a one-line introduction and a button
2. **About:** a photo, a short biography and your skills
3. **Projects:** cards loaded from a JavaScript array, with a filter by technology
4. **Contact:** a form with JavaScript validation
5. **Dark mode** that remembers the choice (localStorage)
6. **Responsive** at phone, tablet and desktop sizes

## Plan before you code
1. Sketch the layout on paper, first for a phone and then for a desktop.
2. Choose 2–3 colours and 2 fonts.
3. Create the files:

```text
portfolio/
  index.html
  css/style.css
  js/main.js
  images/
```

## Today: the HTML skeleton
```html
<header class="navbar">
  <a href="#" class="logo">Asha.dev</a>
  <nav><a href="#about">About</a><a href="#projects">Projects</a><a href="#contact">Contact</a></nav>
  <button id="themeBtn" aria-label="Toggle dark mode">🌙</button>
</header>

<main>
  <section class="hero"><h1>Hi, I'm Asha</h1><p>I build friendly websites.</p></section>
  <section id="about">...</section>
  <section id="projects">
    <div class="filters"></div>
    <div class="grid" id="projectGrid"></div>
  </section>
  <section id="contact"><form id="contactForm">...</form></section>
</main>
<footer>© 2026 Asha</footer>
```

## Today's tasks
1. Create the folders and files.
2. Write the full HTML with real content for you.
3. Check the structure in the browser, even without any CSS yet.

=== Final project part 2: build ===
Today you'll add the styles and the interactivity.

## The project data and rendering
```js
const projects = [
  { title: "To-do App", tech: "JavaScript", img: "images/todo.png", link: "#" },
  { title: "Landing Page", tech: "CSS", img: "images/landing.png", link: "#" },
  { title: "Quiz App", tech: "JavaScript", img: "images/quiz.png", link: "#" },
];

const grid = document.querySelector("#projectGrid");
const filters = document.querySelector(".filters");

function renderProjects(filter = "All") {
  grid.innerHTML = "";
  projects
    .filter(p => filter === "All" || p.tech === filter)
    .forEach(p => {
      const card = document.createElement("article");
      card.className = "card";
      card.innerHTML = `<img src="${p.img}" alt="${p.title}"><h3>${p.title}</h3><span>${p.tech}</span>`;
      grid.appendChild(card);
    });
}

["All", ...new Set(projects.map(p => p.tech))].forEach(t => {
  const b = document.createElement("button");
  b.textContent = t;
  b.addEventListener("click", () => renderProjects(t));
  filters.appendChild(b);
});

renderProjects();
```

## Key CSS
```css
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 24px; }
.card { border-radius: 16px; overflow: hidden; box-shadow: 0 6px 20px rgba(0,0,0,.08); transition: transform .25s; }
.card:hover { transform: translateY(-6px); }
.card img { width: 100%; aspect-ratio: 16/10; object-fit: cover; }

body.dark { background: #121815; color: #e6efe9; }
body.dark .card { background: #1d2622; }
```

## Final checklist
- The contact form validates the name, the email and a message of at least 10 characters.
- Dark mode is remembered after a refresh.
- No horizontal scrolling at 375px wide.
- Every image has `alt` text.
- The console shows no errors.

=== Publishing your website ===
Your site is ready, so let's put it online for free.

## Option 1: GitHub Pages
1. Create a free GitHub account.
2. Create a new **public** repository, for example `portfolio`.
3. Upload your files (`index.html` must be in the root folder).
4. Go to **Settings → Pages**, choose the `main` branch and save.
5. After a minute, your site is live at `https://yourname.github.io/portfolio/`.

## Option 2: Netlify Drop
1. Go to Netlify and sign up.
2. Drag your `portfolio` folder onto the **Deploy** area.
3. You get a link straight away, and you can rename it in the site settings.

## Before you publish
- Check every link and every image path. **File names are case-sensitive online.**
- Add a meta description for search engines:

```html
<meta name="description" content="Asha Kumar - beginner web developer portfolio">
```

- Add a favicon:

```html
<link rel="icon" href="images/favicon.png">
```

- Run **Lighthouse** in Chrome's Developer Tools to check performance and accessibility.

## Course review
In 8 weeks you have learned:
- **HTML:** structure, text, links, images, lists, tables, forms and semantic elements
- **CSS:** selectors, colours, fonts, the box model, Flexbox, Grid and responsive design
- **JavaScript:** variables, conditions, loops, functions, arrays, objects, the DOM, events, localStorage and fetch

## What next?
- **React for Beginners**, on this platform
- **Git and GitHub**, for version control
- Build 3 more small projects: a weather app (with an API), a calculator and a notes app

> 🎉 Congratulations on completing Web Development! Share your live link, and take the final exam to earn your certificate.
