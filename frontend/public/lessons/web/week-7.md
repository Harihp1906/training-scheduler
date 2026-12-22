=== Selecting elements ===
The **DOM** (Document Object Model) is the browser's live, tree-shaped version of your HTML. JavaScript uses it to read and change the page.

## Selecting elements
```js
const title = document.querySelector("h1");            // the first match
const cards = document.querySelectorAll(".card");      // every match (a NodeList)
const form = document.getElementById("signup");        // by id
```

`querySelector` accepts any CSS selector:

```js
document.querySelector("nav a.active");
document.querySelector("#contact input[type='email']");
```

## Looping through matches
```js
cards.forEach(card => console.log(card.textContent));
```

## Moving through the tree
```js
const item = document.querySelector("li");
item.parentElement;
item.nextElementSibling;
item.children;
```

> If a selector finds nothing, you get `null`. Check before using the result, or you'll see "Cannot read properties of null".

## Practice
1. Select your `h1` and log its text.
2. Select every link in the nav and log how many there are.
3. Select the first card and log its parent element.

=== Changing content and styles ===
## Changing text and HTML
```js
const title = document.querySelector("h1");
title.textContent = "Welcome back!";

const box = document.querySelector("#info");
box.innerHTML = "<strong>Updated</strong> content";
```

> Use `textContent` for text that users typed. Putting user input into `innerHTML` can let attackers inject their own HTML and scripts.

## Changing attributes
```js
const img = document.querySelector("img");
img.src = "images/new.jpg";
img.alt = "New photo";
img.setAttribute("width", "200");
```

## Changing styles
```js
title.style.color = "seagreen";
title.style.fontSize = "48px";
```

## Classes (the better way to change styles)
```js
title.classList.add("highlight");
title.classList.remove("hidden");
title.classList.toggle("dark");
title.classList.contains("dark");
```

## Creating and removing elements
```js
const li = document.createElement("li");
li.textContent = "New task";
document.querySelector("ul").appendChild(li);

li.remove();
```

## Practice
1. Change the heading text and colour from JavaScript.
2. Add 5 list items with a loop.
3. Add a `.dark` class to `body` that switches the page to a dark theme.

=== Events ===
**Events** let your code react to what users do.

```js
const btn = document.querySelector("#likeBtn");
let likes = 0;

btn.addEventListener("click", () => {
  likes++;
  btn.textContent = `👍 ${likes}`;
});
```

## Common events
- `click`, `dblclick`
- `input` (fires on every keystroke), `change`
- `submit` (on forms)
- `keydown`, `keyup`
- `mouseenter`, `mouseleave`
- `scroll`, `resize` (on `window`)
- `DOMContentLoaded` (when the page is ready)

## The event object
```js
document.addEventListener("keydown", (e) => {
  console.log("You pressed", e.key);
});

document.querySelector("a").addEventListener("click", (e) => {
  e.preventDefault();      // stop the browser's default action
});
```

## A dark-mode toggle
```js
document.querySelector("#themeBtn").addEventListener("click", () => {
  document.body.classList.toggle("dark");
});
```

## Event delegation
Put one listener on the parent instead of one on every child:

```js
document.querySelector("#list").addEventListener("click", (e) => {
  if (e.target.tagName === "LI") e.target.classList.toggle("done");
});
```

## Practice
1. Build a counter with + and − buttons.
2. Show a live character count under a `textarea` using the `input` event.
3. Make the header change colour once the page is scrolled.

=== Forms with JavaScript ===
JavaScript can check form fields and give users instant feedback.

```html
<form id="signup">
  <input id="email" type="email" placeholder="Email">
  <input id="password" type="password" placeholder="Password">
  <p id="error" class="error"></p>
  <button>Sign up</button>
</form>
```

```js
const form = document.querySelector("#signup");
const error = document.querySelector("#error");

form.addEventListener("submit", (e) => {
  e.preventDefault();   // stop the page from reloading

  const email = document.querySelector("#email").value.trim();
  const password = document.querySelector("#password").value;

  if (!email.includes("@")) {
    error.textContent = "Please enter a valid email.";
    return;
  }
  if (password.length < 8) {
    error.textContent = "Password must be at least 8 characters.";
    return;
  }

  error.textContent = "";
  form.reset();
  alert(`Welcome, ${email}!`);
});
```

## Reading the values
- `input.value`: the text
- `checkbox.checked`: `true` or `false`
- `select.value`: the chosen option

## FormData
```js
const data = new FormData(form);
console.log(Object.fromEntries(data));   // { email: "...", password: "..." }
```

The inputs need `name` attributes for `FormData` to work.

## Practice
1. Show a red border on fields that are invalid.
2. Add a "show password" checkbox.
3. Add a "confirm password" field and check that it matches.

=== Week 7 practice: to-do app ===
This week's project builds a complete **to-do app** with the DOM.

## The HTML
```html
<div class="todo">
  <h1>My Tasks</h1>
  <form id="todoForm">
    <input id="taskInput" placeholder="What do you need to do?" required>
    <button>Add</button>
  </form>
  <p id="count"></p>
  <ul id="list"></ul>
</div>
```

## The JavaScript
```js
const form = document.querySelector("#todoForm");
const input = document.querySelector("#taskInput");
const list = document.querySelector("#list");
const count = document.querySelector("#count");

let tasks = [];

function render() {
  list.innerHTML = "";
  tasks.forEach((task, i) => {
    const li = document.createElement("li");
    li.textContent = task.text;
    if (task.done) li.classList.add("done");

    li.addEventListener("click", () => {
      tasks[i].done = !tasks[i].done;
      render();
    });

    const del = document.createElement("button");
    del.textContent = "✕";
    del.addEventListener("click", (e) => {
      e.stopPropagation();
      tasks.splice(i, 1);
      render();
    });

    li.appendChild(del);
    list.appendChild(li);
  });
  const left = tasks.filter(t => !t.done).length;
  count.textContent = `${left} of ${tasks.length} tasks left`;
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  tasks.push({ text: input.value.trim(), done: false });
  input.value = "";
  render();
});

render();
```

## Some CSS
```css
.done { text-decoration: line-through; opacity: 0.5; }
#list li { display: flex; justify-content: space-between; padding: 10px; cursor: pointer; }
```

## Challenges
1. Add "All / Active / Done" filter buttons.
2. Double-click a task to edit it.
3. Add a "Clear completed" button.

## Week 7 checklist
- I can select and change elements.
- I can handle events, including on forms.
- I can build an interactive app with the DOM.
