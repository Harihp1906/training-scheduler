=== Introduction to CSS ===
**CSS** (Cascading Style Sheets) controls how HTML looks: its colours, fonts, spacing and layout.

## CSS syntax
```css
h1 {
  color: seagreen;
  font-size: 40px;
}
```

- `h1` is the **selector**: which elements to style.
- `color` is a **property**, and `seagreen` is its **value**.
- Each declaration ends with `;`.

## Three ways to add CSS
### 1. An external stylesheet (best)
```html
<head>
  <link rel="stylesheet" href="style.css">
</head>
```

### 2. Internal, in a style tag
```html
<style>
  p { color: gray; }
</style>
```

### 3. Inline (avoid it)
```html
<p style="color: red;">Hello</p>
```

## The cascade
When several rules target the same element:
1. **More specific** selectors win (an `id` beats a `class`, which beats an element).
2. If they're equally specific, the rule written **later** wins.
3. Inline styles beat stylesheets.

## Comments
```css
/* This is a CSS comment */
```

## Practice
1. Create `style.css`, link it to your profile page, and change the colour of the `h1`.
2. Add the same rule inline with a different colour, and see which one wins.
3. Change the font size of every paragraph.

=== Selectors ===
Selectors choose which elements to style.

```css
/* element */
p { line-height: 1.6; }

/* class: reusable, and can go on many elements */
.card { border: 1px solid #ddd; }

/* id: unique, for one element only */
#hero { background: #f1f8f4; }

/* group */
h1, h2, h3 { font-family: Georgia, serif; }

/* descendant: any a inside nav */
nav a { text-decoration: none; }

/* direct child */
ul > li { margin-bottom: 4px; }
```

```html
<div class="card featured">...</div>   <!-- two classes -->
<section id="hero">...</section>
```

## Pseudo-classes
```css
a:hover { color: seagreen; }
input:focus { outline: 2px solid seagreen; }
li:first-child { font-weight: bold; }
li:nth-child(even) { background: #f7f7f7; }
button:disabled { opacity: 0.5; }
```

## Attribute selectors
```css
input[type="email"] { border-color: steelblue; }
a[target="_blank"]::after { content: " ↗"; }
```

## Pseudo-elements
```css
p::first-letter { font-size: 2em; }
.note::before { content: "💡 "; }
```

## Practice
1. Give three paragraphs the class `highlight` and style it.
2. Make your nav links change colour on hover.
3. Give a table zebra stripes with `tr:nth-child(even)`.

=== Colours and backgrounds ===
## Ways to write a colour
```css
color: seagreen;                 /* a name */
color: #2d6a4f;                  /* hex */
color: rgb(45, 106, 79);         /* red, green, blue */
color: rgba(45, 106, 79, 0.5);   /* with transparency */
color: hsl(152, 40%, 30%);       /* hue, saturation, lightness */
```

## Background colour and image
```css
body {
  background-color: #f8f9fa;
}

.hero {
  background-image: url("images/banner.jpg");
  background-size: cover;        /* fill the box */
  background-position: center;
  background-repeat: no-repeat;
}
```

## Gradients
```css
.banner {
  background: linear-gradient(135deg, #2d6a4f, #74c69d);
}

.circle {
  background: radial-gradient(circle, #fff, #b7e4c7);
}
```

## Opacity
```css
.faded { opacity: 0.6; }
```

## CSS variables
Store your colours in one place:

```css
:root {
  --primary: #2d6a4f;
  --light: #f1f8f4;
}

button { background: var(--primary); }
section { background: var(--light); }
```

## Practice
1. Choose a colour palette of 3–4 colours and save them as CSS variables.
2. Give your header a gradient background.
3. Add a hero section with a background image that covers the area.

=== Text and fonts ===
## Font properties
```css
body {
  font-family: "Inter", Arial, sans-serif;   /* fallback fonts come after the first choice */
  font-size: 16px;
  line-height: 1.6;
}

h1 {
  font-size: 2.5rem;     /* rem is relative to the root font size */
  font-weight: 600;
  letter-spacing: 0.5px;
}

.caption {
  font-style: italic;
}
```

## Text properties
```css
p {
  color: #333;
  text-align: justify;          /* left, right, center or justify */
}

a {
  text-decoration: none;        /* removes the underline */
}

.label {
  text-transform: uppercase;
}

h2 {
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.2);
}
```

## Google Fonts
1. Visit fonts.google.com and choose a font.
2. Copy the `<link>` tag into your `<head>`.
3. Use the font in your CSS:

```html
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600&display=swap" rel="stylesheet">
```

```css
h1, h2 { font-family: "Poppins", sans-serif; }
```

## Units
- `px`: a fixed size
- `rem`: relative to the root font size (usually 16px). This is the best choice for font sizes.
- `em`: relative to the parent's font size
- `%`: relative to the parent

## Practice
1. Add a Google Font for headings and another for body text.
2. Make the nav links uppercase with a little letter spacing.
3. Set a comfortable `line-height` and maximum width for paragraphs, for example `max-width: 65ch`.

=== The box model ===
Every element is a rectangular box made of four layers:

1. **Content**: the text or image
2. **Padding**: the space inside the border
3. **Border**: the line around the padding
4. **Margin**: the space outside the border

```css
.card {
  width: 300px;
  padding: 20px;
  border: 1px solid #ddd;
  margin: 16px;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}
```

## Shorthand
```css
margin: 10px;                 /* all four sides */
margin: 10px 20px;            /* top and bottom | left and right */
margin: 10px 20px 5px 0;      /* top | right | bottom | left (clockwise) */
margin: 0 auto;               /* centres a block that has a width */
```

## box-sizing
By default, `width` only covers the content, and the padding and border are added on top. This rule makes sizes much easier to predict:

```css
* {
  box-sizing: border-box;
}
```

## Borders
```css
border: 2px dashed seagreen;
border-bottom: 3px solid #2d6a4f;
border-radius: 50%;            /* turns a square into a circle */
```

## Seeing the box
Open the browser's Developer Tools (F12), select an element and look at the **box model** diagram in the Styles panel.

## Practice
1. Style your sections as cards with padding, a border radius and a shadow.
2. Centre your `main` content with `max-width: 900px; margin: 0 auto;`.
3. Make your profile photo round.

## Week 3 checklist
- I can link a stylesheet and use selectors.
- I can style colours, backgrounds, fonts and text.
- I understand the box model and `box-sizing`.
