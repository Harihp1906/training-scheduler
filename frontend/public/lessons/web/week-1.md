=== How the web works ===
Welcome to Web Development! Over **8 weeks**, at about **one hour a day, five days a week**, you'll learn HTML, CSS and JavaScript, and publish your own website.

## What happens when you open a website?
1. You type an address such as `example.com` into the browser.
2. **DNS** turns that name into the server's IP address.
3. The browser sends an **HTTP request** to the server.
4. The server sends back files: **HTML**, **CSS**, **JavaScript** and images.
5. The browser reads those files and draws the page.

## The three languages of the web
- **HTML:** the *structure*, such as headings, paragraphs and images
- **CSS:** the *style*, such as colours, fonts and layout
- **JavaScript:** the *behaviour*, such as clicks, animations and loading data

Think of a house: HTML is the walls, CSS is the paint and furniture, and JavaScript is the electricity.

## Front end and back end
- The **front end** is what runs in the browser. That's this course.
- The **back end** runs on the server: databases, logins and APIs.

## Your tools
- **A browser:** Chrome or Firefox, with the Developer Tools (press F12)
- **An editor:** VS Code, with the **Live Server** extension

## Practice
1. Install VS Code and the Live Server extension.
2. Open any website, press F12 and look at the **Elements** tab. That's its HTML!
3. Write down three websites you like, and what you like about their design.

=== Your first HTML page ===
Create a folder called `my-site` and a file called `index.html` inside it:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>My First Page</title>
</head>
<body>
  <h1>Hello, World!</h1>
  <p>This is my very first web page.</p>
</body>
</html>
```

Right-click the file and choose **Open with Live Server**.

## The structure
- `<!DOCTYPE html>`: tells the browser this page uses HTML5
- `<html>`: the root element that contains everything else
- `<head>`: information about the page, such as the title and settings
- `<title>`: the text shown in the browser tab
- `<body>`: everything you see on the page

## Elements and tags
An **element** usually has an opening tag, content and a closing tag:

```html
<p>This is a paragraph.</p>
```

Some elements have no content, and so no closing tag: `<br>`, `<img>`, `<hr>`.

## Attributes
Attributes add extra information to an element:

```html
<html lang="en">
<a href="https://example.com">Link</a>
```

## Practice
1. Create `index.html` with your name as the `h1` and a short paragraph about yourself.
2. Change the page title and check the browser tab.
3. Press F12 and find your `h1` in the Elements panel.

=== Headings, paragraphs and formatting ===
## Headings
HTML has six levels of heading:

```html
<h1>Main title</h1>
<h2>Section</h2>
<h3>Sub-section</h3>
<h4>Smaller heading</h4>
```

> Use only one `<h1>` per page, and don't skip levels. Headings give the page its outline for search engines and screen readers.

## Paragraphs and line breaks
```html
<p>This is a paragraph. Browsers ignore extra spaces
   and new lines in the code.</p>
<p>First line<br>Second line</p>
<hr>
```

## Text formatting
```html
<p><strong>Important</strong> text and <em>emphasised</em> text.</p>
<p>H<sub>2</sub>O and E = mc<sup>2</sup></p>
<p><mark>Highlighted</mark>, <small>small</small> and <del>deleted</del> text.</p>
<p>Use the <code>print()</code> function.</p>
<blockquote>Learning never exhausts the mind.</blockquote>
```

## Comments
```html
<!-- This is a comment. It doesn't show on the page. -->
```

## Practice
1. Write a short article with an `h1`, two `h2` sections and paragraphs.
2. Use `strong`, `em` and `mark` in your text.
3. Write a chemistry formula and a maths formula using `sub` and `sup`.

=== Links and images ===
## Links
```html
<a href="https://www.wikipedia.org">Visit Wikipedia</a>
<a href="about.html">About me</a>                  <!-- a page in the same folder -->
<a href="https://example.com" target="_blank">Open in a new tab</a>
<a href="mailto:hello@example.com">Email me</a>
<a href="#contact">Jump to the contact section</a>
```

`href` is the address the link goes to. A `#` link jumps to the element with that `id`:

```html
<h2 id="contact">Contact</h2>
```

## Images
```html
<img src="images/photo.jpg" alt="Me at the beach" width="300">
```

- `src` is the path or URL of the image.
- `alt` is the text read by screen readers and shown if the image fails to load. **Always include it.**

## Paths
- `photo.jpg`: in the same folder
- `images/photo.jpg`: inside the `images` folder
- `../photo.jpg`: one folder up

## An image that links somewhere
```html
<a href="gallery.html"><img src="thumb.jpg" alt="Open gallery"></a>
```

## Figure and caption
```html
<figure>
  <img src="chart.png" alt="Sales chart">
  <figcaption>Monthly sales, 2026</figcaption>
</figure>
```

## Practice
1. Create `about.html` and link to it from `index.html`, and back again.
2. Add an image of yourself, or of something you like, with good `alt` text.
3. Add an "Email me" link and a link that opens in a new tab.

=== Lists ===
## Unordered list (bullets)
```html
<ul>
  <li>HTML</li>
  <li>CSS</li>
  <li>JavaScript</li>
</ul>
```

## Ordered list (numbers)
```html
<ol>
  <li>Install VS Code</li>
  <li>Create index.html</li>
  <li>Open with Live Server</li>
</ol>
```

`<ol type="A">` uses letters, and `<ol start="5">` starts counting at 5.

## Nested lists
```html
<ul>
  <li>Frontend
    <ul>
      <li>HTML</li>
      <li>CSS</li>
    </ul>
  </li>
  <li>Backend</li>
</ul>
```

## Description list
```html
<dl>
  <dt>HTML</dt>
  <dd>The structure of a web page.</dd>
  <dt>CSS</dt>
  <dd>The style of a web page.</dd>
</dl>
```

## Lists as navigation menus
Menus are usually built from lists. You'll style them with CSS in Week 3:

```html
<nav>
  <ul>
    <li><a href="index.html">Home</a></li>
    <li><a href="about.html">About</a></li>
  </ul>
</nav>
```

## Practice
1. Make a list of your top 5 films or books.
2. Write a recipe with an ingredients list (`ul`) and steps (`ol`).
3. Add a navigation list to both of your pages.

## Week 1 checklist
- I understand how a browser loads a page.
- I can write an HTML page with headings, text, links, images and lists.
