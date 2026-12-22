=== Display and position ===
## display
- `block`: starts on a new line and takes the full width (`div`, `p`, `h1`)
- `inline`: sits in the line of text, and ignores width and height (`span`, `a`)
- `inline-block`: sits in the line, but respects width and height
- `none`: hides the element completely

```css
nav a {
  display: inline-block;
  padding: 8px 14px;
}
.hidden { display: none; }
```

## position
```css
.relative { position: relative; top: 10px; }   /* moved from where it would normally be */
.absolute { position: absolute; top: 0; right: 0; }   /* placed inside the nearest positioned parent */
.fixed    { position: fixed; bottom: 20px; right: 20px; } /* fixed to the screen */
.sticky   { position: sticky; top: 0; }        /* sticks when you scroll to it */
```

## A badge in the corner of a card
```css
.card { position: relative; }
.badge {
  position: absolute;
  top: 10px;
  right: 10px;
  background: crimson;
  color: white;
  padding: 2px 8px;
  border-radius: 99px;
}
```

## z-index
`z-index` controls which elements appear on top. It only works on positioned elements.

```css
.modal { position: fixed; z-index: 100; }
```

## Practice
1. Make your header sticky.
2. Add a "Back to top" button fixed in the bottom-right corner.
3. Put a "NEW" badge on a project card.

=== Flexbox ===
**Flexbox** lays out items in a row or a column, and makes alignment easy.

```css
.navbar {
  display: flex;
  justify-content: space-between;  /* the main axis (horizontal by default) */
  align-items: center;             /* the cross axis (vertical) */
  gap: 16px;
}
```

## Container properties
```css
.container {
  display: flex;
  flex-direction: row;        /* row | column */
  justify-content: center;    /* flex-start | center | space-between | space-around | space-evenly */
  align-items: stretch;       /* flex-start | center | flex-end | stretch */
  flex-wrap: wrap;            /* let items move onto the next line */
  gap: 20px;
}
```

## Item properties
```css
.sidebar { flex: 0 0 250px; }  /* don't grow, don't shrink, 250px wide */
.content { flex: 1; }          /* take the remaining space */
```

## Centring anything
```css
.center {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
}
```

## A row of cards
```css
.cards {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
}
.cards .card {
  flex: 1 1 250px;   /* grows, shrinks, and is at least 250px wide */
}
```

## Practice
1. Build a navbar with the logo on the left and the links on the right.
2. Centre a login box in the middle of the screen.
3. Make a row of 3 cards that wraps onto two rows on narrow screens.

=== Grid ===
**CSS Grid** lays out items in **rows and columns at the same time**.

```css
.gallery {
  display: grid;
  grid-template-columns: repeat(3, 1fr);   /* 3 equal columns */
  gap: 20px;
}
```

`fr` means "a fraction of the free space".

## Responsive columns without media queries
```css
.gallery {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 20px;
}
```

This fits as many 220px-or-wider columns as the screen has room for.

## Spanning
```css
.featured {
  grid-column: span 2;
  grid-row: span 2;
}
```

## A page layout with named areas
```css
.page {
  display: grid;
  grid-template-columns: 220px 1fr;
  grid-template-rows: auto 1fr auto;
  grid-template-areas:
    "header header"
    "sidebar main"
    "footer footer";
  min-height: 100vh;
}
header  { grid-area: header; }
aside   { grid-area: sidebar; }
main    { grid-area: main; }
footer  { grid-area: footer; }
```

## Flexbox or Grid?
- **Flexbox:** one direction, such as navbars, button rows and centring
- **Grid:** two directions, such as page layouts and galleries

## Practice
1. Build a photo gallery with `auto-fit` and `minmax`.
2. Make one gallery item span two columns.
3. Build a page layout with a header, a sidebar, the main content and a footer, using named areas.

=== Responsive design ===
A **responsive** website works on phones, tablets and desktops.

## 1. The viewport tag (always include it)
```html
<meta name="viewport" content="width=device-width, initial-scale=1.0">
```

## 2. Flexible sizes
```css
img { max-width: 100%; height: auto; }
.container { width: min(1100px, 92%); margin: 0 auto; }
```

## 3. Media queries
```css
/* mobile-first: the base styles are for small screens */
.cards { display: grid; grid-template-columns: 1fr; gap: 16px; }

@media (min-width: 600px) {
  .cards { grid-template-columns: repeat(2, 1fr); }
}

@media (min-width: 1000px) {
  .cards { grid-template-columns: repeat(3, 1fr); }
}
```

## 4. A navbar for small screens
```css
@media (max-width: 600px) {
  .navbar { flex-direction: column; gap: 8px; }
}
```

## 5. Fluid text
```css
h1 { font-size: clamp(1.8rem, 4vw, 3rem); }
```

`clamp(min, preferred, max)` scales the size smoothly between the limits.

## Testing
In Chrome's Developer Tools, click the **device toolbar** icon (Ctrl + Shift + M) to preview phone sizes.

## Practice
1. Make your profile page look good at 375px, 768px and 1200px wide.
2. Use `clamp()` for your main heading.
3. Stack the navbar vertically on phones.

=== Week 4 practice: landing page ===
This week's project uses everything you've learned about CSS.

## The task
Build a responsive **landing page** for an imaginary course, for example "Learn Python in 8 Weeks". It should include:
1. A sticky navbar (Flexbox)
2. A hero section with a gradient, a heading, a paragraph and a button
3. A features section with 3 cards (Grid, with `auto-fit`)
4. A pricing section with 2–3 plans
5. A footer

## A starter for the CSS
```css
:root { --primary: #2d6a4f; --light: #f1f8f4; --ink: #1f2d27; }
* { box-sizing: border-box; margin: 0; }
body { font-family: "Inter", sans-serif; color: var(--ink); line-height: 1.6; }
.container { width: min(1100px, 92%); margin: 0 auto; }

.navbar {
  position: sticky; top: 0; background: white;
  display: flex; justify-content: space-between; align-items: center;
  padding: 16px 4%; box-shadow: 0 2px 10px rgba(0,0,0,.05);
}

.hero {
  background: linear-gradient(135deg, var(--light), #d8f3dc);
  padding: 100px 0; text-align: center;
}
.hero h1 { font-size: clamp(2rem, 5vw, 3.4rem); }

.btn {
  display: inline-block; margin-top: 20px; padding: 12px 28px;
  background: var(--primary); color: white; border-radius: 99px;
  text-decoration: none; transition: transform .2s;
}
.btn:hover { transform: translateY(-2px); }

.features {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 24px; padding: 70px 0;
}
.card { padding: 28px; border-radius: 16px; background: white; box-shadow: 0 6px 20px rgba(0,0,0,.06); }
```

## Checklist
- It looks good on a phone and on a desktop.
- The buttons have hover effects.
- The colours come from CSS variables.

## Week 4 checklist
- I can use `display` and `position`.
- I can build layouts with Flexbox and Grid.
- I can make pages responsive with media queries.
