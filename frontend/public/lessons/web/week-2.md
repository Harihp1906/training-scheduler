=== Tables ===
Tables show data in rows and columns.

```html
<table>
  <caption>Course results</caption>
  <thead>
    <tr>
      <th>Student</th>
      <th>Course</th>
      <th>Score</th>
    </tr>
  </thead>
  <tbody>
    <tr><td>Asha</td><td>Python</td><td>91</td></tr>
    <tr><td>Ravi</td><td>Java</td><td>84</td></tr>
  </tbody>
</table>
```

## Table elements
- `<table>`: the whole table
- `<tr>`: a table row
- `<th>`: a header cell (bold and centred by default)
- `<td>`: a data cell
- `<thead>`, `<tbody>`, `<tfoot>`: group the rows
- `<caption>`: the table's title

## Merging cells
```html
<tr>
  <td colspan="2">Spans two columns</td>
</tr>
<tr>
  <td rowspan="2">Spans two rows</td>
</tr>
```

## A quick border
You'll style tables properly with CSS, but this helps while you're learning:

```html
<table border="1">
```

> Use tables only for **data**, never for page layout.

## Practice
1. Make a timetable for your week, with days as columns.
2. Make a price list with a `tfoot` row that shows the total.
3. Use `colspan` for a "Lunch break" row.

=== Forms ===
Forms collect input from users, for sign-ups, searches and feedback.

```html
<form action="/submit" method="post">
  <label for="name">Full name</label>
  <input type="text" id="name" name="name" placeholder="Asha Kumar">

  <label for="email">Email</label>
  <input type="email" id="email" name="email">

  <label for="msg">Message</label>
  <textarea id="msg" name="message" rows="4"></textarea>

  <button type="submit">Send</button>
</form>
```

## Key parts
- `action`: where the data is sent
- `method`: `get` puts the data in the URL, and `post` sends it in the request body
- `name`: the key each value is sent under
- `label for="id"`: connects the label to its input. Clicking the label focuses the input.

## Dropdowns
```html
<label for="course">Course</label>
<select id="course" name="course">
  <option value="py">Python</option>
  <option value="java" selected>Java</option>
</select>
```

## Checkboxes and radio buttons
```html
<p>Level:</p>
<input type="radio" id="beg" name="level" value="beginner">
<label for="beg">Beginner</label>
<input type="radio" id="adv" name="level" value="advanced">
<label for="adv">Advanced</label>

<input type="checkbox" id="news" name="newsletter">
<label for="news">Send me updates</label>
```

Radio buttons that share a `name` form a group, and only one in the group can be chosen.

## Practice
1. Build a contact form with a name, an email and a message.
2. Build a course sign-up form with a dropdown and radio buttons.
3. Click each label and check that it focuses the right input.

=== Input types and validation ===
HTML5 has many input types. On phones, they also show the right keyboard.

```html
<input type="email">
<input type="password">
<input type="number" min="1" max="10" step="1">
<input type="tel">
<input type="url">
<input type="date">
<input type="time">
<input type="color">
<input type="range" min="0" max="100">
<input type="file">
<input type="search">
```

## Built-in validation
The browser checks these rules before it sends the form:

```html
<input type="text" name="username" required minlength="3" maxlength="15">
<input type="email" name="email" required>
<input type="number" name="age" min="13" max="100">
<input type="text" name="pin" pattern="[0-9]{6}" title="Enter a 6-digit PIN code">
```

- `required`: the field can't be empty
- `minlength` / `maxlength`: the length limits for text
- `min` / `max`: the limits for numbers and dates
- `pattern`: a regular expression the value must match

## Grouping fields
```html
<fieldset>
  <legend>Personal details</legend>
  <!-- inputs -->
</fieldset>
```

> Browser checks make forms friendlier, but a real server must **always** check the data again.

## Practice
1. Build a registration form with a username (3–15 characters), an email, a password (at least 8 characters) and a date of birth.
2. Add a 6-digit PIN field using `pattern`.
3. Try to submit the form empty and look at the browser's messages.

=== Semantic HTML ===
**Semantic** elements describe the *meaning* of their content. They help search engines, screen readers and other developers.

```html
<body>
  <header>
    <h1>Asha's Portfolio</h1>
    <nav>
      <a href="#about">About</a>
      <a href="#projects">Projects</a>
    </nav>
  </header>

  <main>
    <section id="about">
      <h2>About me</h2>
      <p>I'm learning web development.</p>
    </section>

    <section id="projects">
      <h2>Projects</h2>
      <article>
        <h3>To-do App</h3>
        <p>A simple task manager.</p>
      </article>
    </section>

    <aside>Currently learning: CSS Grid</aside>
  </main>

  <footer>
    <p>&copy; 2026 Asha</p>
  </footer>
</body>
```

## The main semantic elements
- `<header>`: the introduction or top of a page or section
- `<nav>`: the main navigation links
- `<main>`: the main content. Use only one per page.
- `<section>`: a themed group of content, usually with a heading
- `<article>`: a self-contained item, such as a blog post or a product card
- `<aside>`: side content
- `<footer>`: the bottom of a page or section

## div and span
`<div>` (a block) and `<span>` (inline) have **no** meaning. Use them only for styling, when no semantic element fits.

## Practice
1. Rewrite your `index.html` using `header`, `nav`, `main` and `footer`.
2. Turn each item on your list of favourites into an `article`.
3. Explain when you'd use `section` and when you'd use `div`.

=== Week 2 practice: profile page ===
This week's project combines everything from Weeks 1 and 2 into one complete page.

## The task
Build `profile.html`, a personal profile page that includes:
1. A `header` with your name and a `nav` with links to each section
2. An **About** section with a photo and a paragraph
3. A **Skills** section with a list
4. An **Education** section with a table
5. A **Contact** section with a validated form
6. A `footer`

## A starter outline
```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Asha Kumar | Profile</title>
</head>
<body>
  <header>
    <h1>Asha Kumar</h1>
    <nav>
      <a href="#about">About</a> |
      <a href="#skills">Skills</a> |
      <a href="#education">Education</a> |
      <a href="#contact">Contact</a>
    </nav>
  </header>

  <main>
    <section id="about">
      <h2>About me</h2>
      <img src="me.jpg" alt="Photo of Asha" width="160">
      <p>I'm a beginner web developer from Chennai.</p>
    </section>

    <section id="skills">
      <h2>Skills</h2>
      <ul><li>HTML</li><li>Learning CSS</li></ul>
    </section>

    <section id="education">
      <h2>Education</h2>
      <table border="1">
        <tr><th>Year</th><th>Course</th><th>Institute</th></tr>
        <tr><td>2026</td><td>B.Sc Computer Science</td><td>ABC College</td></tr>
      </table>
    </section>

    <section id="contact">
      <h2>Contact</h2>
      <form>
        <label for="n">Name</label>
        <input id="n" name="name" required>
        <label for="e">Email</label>
        <input id="e" type="email" name="email" required>
        <button>Send</button>
      </form>
    </section>
  </main>

  <footer><p>&copy; 2026 Asha Kumar</p></footer>
</body>
</html>
```

## Checklist
- Every image has `alt` text.
- Every input has a `label`.
- There's only one `h1`.
- The links in the `nav` jump to the right sections.

Next week you'll make this page look great with CSS!

## Week 2 checklist
- I can build tables and forms.
- I can use HTML5 input types and validation.
- I can structure a page with semantic elements.
