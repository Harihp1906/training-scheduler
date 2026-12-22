=== Final project part 1: plan ===
In this final week you'll build **CourseHub**, a small course catalogue app. It uses everything from the course.

## The features
1. **Catalogue page:** course cards loaded from data, with search and a level filter
2. **Course detail page:** `/course/:id`, with the full description and an "Add to my list" button
3. **My List page:** the saved courses, kept in localStorage
4. **Theme toggle** (Context)
5. A navbar with active links, and a 404 page

## The component plan
```text
App
 ├── ThemeProvider, MyListProvider (context)
 ├── Navbar
 └── Routes
      ├── CatalogPage  → SearchBar, LevelFilter, CourseGrid → CourseCard
      ├── DetailPage
      ├── MyListPage
      └── NotFound
```

## The data
Create `src/data/courses.js`:

```js
export const courses = [
  { id: "1", title: "Python Programming", level: "Beginner", weeks: 8, description: "Learn Python from scratch." },
  { id: "2", title: "Java Programming", level: "Intermediate", weeks: 10, description: "Master OOP with Java." },
  { id: "3", title: "SQL & Databases", level: "Beginner", weeks: 5, description: "Query and design databases." },
  { id: "4", title: "React for Beginners", level: "Intermediate", weeks: 6, description: "Build modern UIs." },
];
```

## Today's tasks
1. Create a new Vite project called `coursehub`, and install `react-router-dom`.
2. Create the folders `components`, `pages`, `context` and `data`.
3. Add the data file and the empty page components.
4. Set up the routes so that every page shows its own title.

=== Final project part 2: components ===
Today you'll build the catalogue page and its components.

```jsx
// components/CourseCard.jsx
import { Link } from "react-router-dom";

export default function CourseCard({ course }) {
  return (
    <article className="card">
      <span className={`badge ${course.level.toLowerCase()}`}>{course.level}</span>
      <h3>{course.title}</h3>
      <p>{course.weeks} weeks</p>
      <Link to={`/course/${course.id}`} className="btn">View course</Link>
    </article>
  );
}
```

```jsx
// pages/CatalogPage.jsx
import { useState } from "react";
import { courses } from "../data/courses";
import CourseCard from "../components/CourseCard";

export default function CatalogPage() {
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("All");

  const levels = ["All", ...new Set(courses.map(c => c.level))];
  const visible = courses.filter(c =>
    c.title.toLowerCase().includes(query.toLowerCase()) &&
    (level === "All" || c.level === level)
  );

  return (
    <section>
      <h1>Course catalogue</h1>
      <div className="toolbar">
        <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search courses" />
        <select value={level} onChange={e => setLevel(e.target.value)}>
          {levels.map(l => <option key={l}>{l}</option>)}
        </select>
      </div>
      <div className="grid">
        {visible.map(c => <CourseCard key={c.id} course={c} />)}
      </div>
      {visible.length === 0 && <p>No courses match your search.</p>}
    </section>
  );
}
```

## Today's tasks
1. Build `CourseCard` and `CatalogPage`.
2. Style the grid with CSS Grid, using `auto-fit` and `minmax`.
3. Give the cards a hover effect.

=== Final project part 3: data and state ===
Today you'll add the shared "My List" state and the detail page.

```jsx
// context/MyListContext.jsx
import { createContext, useContext, useEffect, useState } from "react";

const MyListContext = createContext(null);

export function MyListProvider({ children }) {
  const [ids, setIds] = useState(() => JSON.parse(localStorage.getItem("mylist")) || []);

  useEffect(() => localStorage.setItem("mylist", JSON.stringify(ids)), [ids]);

  const toggle = (id) => setIds(list => (list.includes(id) ? list.filter(x => x !== id) : [...list, id]));
  const has = (id) => ids.includes(id);

  return <MyListContext.Provider value={{ ids, toggle, has }}>{children}</MyListContext.Provider>;
}

export const useMyList = () => useContext(MyListContext);
```

```jsx
// pages/DetailPage.jsx
import { useParams, useNavigate } from "react-router-dom";
import { courses } from "../data/courses";
import { useMyList } from "../context/MyListContext";

export default function DetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { has, toggle } = useMyList();
  const course = courses.find(c => c.id === id);

  if (!course) return <p>Course not found.</p>;

  return (
    <article>
      <button onClick={() => navigate(-1)}>← Back</button>
      <h1>{course.title}</h1>
      <p>{course.level} · {course.weeks} weeks</p>
      <p>{course.description}</p>
      <button onClick={() => toggle(course.id)}>
        {has(course.id) ? "✓ In my list" : "+ Add to my list"}
      </button>
    </article>
  );
}
```

## Today's tasks
1. Add `MyListProvider` around your routes.
2. Build `DetailPage` and `MyListPage`. My List shows the saved courses, or a friendly empty message.
3. Show the number of saved courses in the navbar, for example "My List (2)".

=== Final project part 4: polish ===
Today you'll make the app feel complete and professional.

## A polish checklist
- **Theme:** add the `ThemeProvider` from Week 5 and a toggle in the navbar.
- **Loading feel:** pretend to load the data with `setTimeout` and show skeleton cards for 600 ms.
- **Empty states:** friendly messages when the search finds nothing and when My List is empty.
- **Accessibility:** every button has text or an `aria-label`, the images have `alt` text, and the focus ring is visible.
- **Responsive:** check the app at 375px, 768px and 1200px.
- **Animation:** cards fade in with a simple CSS animation.

```css
.card { animation: fadeUp .4s ease both; }
@keyframes fadeUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }

@media (prefers-reduced-motion: reduce) {
  .card { animation: none; }
}
```

## A code-quality checklist
- Each component does one job.
- Nothing in state can be calculated from other state.
- The console shows no warnings, especially "missing key" warnings.
- The names are clear: `handleSubmit` and `isLoading`, not `x` and `flag`.

## Test the user journeys
1. Search for "java" and open the course.
2. Add 2 courses to My List, refresh the page, and check they're still there.
3. Toggle dark mode and visit every page.
4. Visit `/abc` and check that the 404 page appears.

=== Deploying your app ===
Let's put CourseHub online.

## 1. Build the app
```bash
npm run build
```

This creates a `dist` folder with small, optimised files. Preview the build locally:

```bash
npm run preview
```

## 2. Deploy to Netlify or Vercel
**Netlify Drop:** drag the `dist` folder onto app.netlify.com/drop.

**Vercel or Netlify with Git:**
1. Push your project to GitHub.
2. Import the repository on Vercel or Netlify.
3. Set the build command to `npm run build` and the output folder to `dist`.
4. Every push to `main` now deploys automatically.

## 3. Fix page refreshes on routes
Single-page apps need every path to return `index.html`.

- **Netlify:** create `public/_redirects` containing:

```text
/*  /index.html  200
```

- **Vercel:** add a `vercel.json` file with a rewrite to `/index.html`.

## 4. Environment variables
```bash
# .env
VITE_API_URL=https://api.example.com
```

```jsx
const api = import.meta.env.VITE_API_URL;
```

Only variables that start with `VITE_` reach the browser, so never put secrets in them.

## Course review
In 6 weeks you have learned:
- JSX, components and props
- Events, state, conditional rendering and lists
- Forms, validation, styling and lifting state up
- Effects, fetching data, the loading and error states, and refs
- Routing, Context, custom hooks and useReducer
- Building and deploying a real app

## What to learn next
- **TypeScript with React**, for safer code
- **TanStack Query**, for server data
- **Next.js**, for full-stack React
- **Testing** with Vitest and React Testing Library

> 🎉 Congratulations on completing React for Beginners! Share your live link, and take the final exam to earn your certificate.
