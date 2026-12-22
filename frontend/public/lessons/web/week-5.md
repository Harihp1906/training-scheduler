=== Introduction to JavaScript ===
**JavaScript** (JS) makes web pages interactive: menus, sliders, forms, games and data loaded from servers. It's the only programming language that runs natively in every browser.

## Adding JavaScript to a page
Put the script at the end of the `body`, or use `defer` in the `head`:

```html
<head>
  <script src="script.js" defer></script>
</head>
```

## Your first script
```js
console.log("Hello from JavaScript!");
alert("Welcome to my site");
```

Open the Developer Tools (F12) and choose **Console** to see the output of `console.log`.

## Statements and comments
```js
// a single-line comment
/* a multi-line
   comment */
let message = "Hi";   // statements end with ;
console.log(message);
```

## The console as a playground
You can type JavaScript straight into the console:

```js
2 + 3
"web".toUpperCase()
```

## Practice
1. Create `script.js`, link it with `defer`, and log your name.
2. Show an alert that welcomes visitors.
3. Use the console as a calculator: work out `365 * 24 * 60`.

=== Variables and data types ===
## Declaring variables
```js
let score = 0;            // can change
const course = "Web";     // cannot be reassigned
score = 10;
```

> Use `const` by default, and `let` only when the value will change. Avoid the old `var`.

## Data types
```js
let name = "Asha";        // string
let age = 21;             // number (integers and decimals)
let price = 99.5;         // number
let isStudent = true;     // boolean
let nothing = null;       // intentionally empty
let notSet;               // undefined
let skills = ["HTML", "CSS"];        // array
let user = { name: "Ravi", age: 22 };// object

console.log(typeof age);  // "number"
```

## Template literals
Backticks let you put variables inside text:

```js
const city = "Chennai";
console.log(`${name} lives in ${city} and is ${age} years old.`);
```

## Converting types
```js
Number("42");        // 42
parseInt("42px");    // 42
parseFloat("3.5");   // 3.5
String(99);          // "99"
Boolean("");         // false
```

## Practice
1. Create variables for a product's name, price and stock, and log a sentence using a template literal.
2. Use `typeof` on five different values.
3. Convert `"25"` to a number and add 5.

=== Operators ===
## Arithmetic
```js
10 + 3   // 13
10 - 3   // 7
10 * 3   // 30
10 / 3   // 3.333...
10 % 3   // 1
2 ** 3   // 8
```

## Assignment
```js
let x = 5;
x += 2;   // 7
x *= 3;   // 21
x++;      // 22
```

## Comparison
```js
5 == "5"    // true  (converts the types first: avoid this)
5 === "5"   // false (strict: always use this)
5 !== 3     // true
5 > 3       // true
```

> Always use `===` and `!==`.

## Logical operators
```js
true && false   // false
true || false   // true
!true           // false
```

## Joining strings
```js
"Hello" + " " + "World"   // "Hello World"
"5" + 3                   // "53" (watch out!)
```

## Nullish and optional chaining
```js
const user = { profile: null };
const nick = user.nickname ?? "Guest";        // use "Guest" if the value is null or undefined
const city = user.profile?.city;              // undefined instead of an error
```

## Practice
1. Calculate the total of 3 items with 18% GST.
2. Compare `0 == ""` with `0 === ""` and explain the difference.
3. Use `??` to show a default username.

=== Conditions ===
```js
const marks = 72;

if (marks >= 90) {
  console.log("Grade A");
} else if (marks >= 75) {
  console.log("Grade B");
} else if (marks >= 60) {
  console.log("Grade C");
} else {
  console.log("Keep practising");
}
```

## The ternary operator
```js
const result = marks >= 40 ? "Pass" : "Fail";
```

## switch
```js
const day = "sat";
switch (day) {
  case "sat":
  case "sun":
    console.log("Weekend");
    break;
  default:
    console.log("Weekday");
}
```

## Truthy and falsy
These values count as **false**: `false`, `0`, `""`, `null`, `undefined` and `NaN`. Everything else counts as true.

```js
const username = "";
if (!username) console.log("Please enter a username");
```

## A greeting based on the time of day
```js
const hour = new Date().getHours();
const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
console.log(greeting);
```

## Practice
1. Write a BMI category checker.
2. Say whether a year is a leap year.
3. Use `switch` to print the name of a month from its number.

=== Loops ===
## for
```js
for (let i = 1; i <= 5; i++) {
  console.log(`7 x ${i} = ${7 * i}`);
}
```

## while
```js
let n = 3;
while (n > 0) {
  console.log(n);
  n--;
}
console.log("Go!");
```

## for...of (over arrays and strings)
```js
const courses = ["HTML", "CSS", "JS"];
for (const c of courses) {
  console.log(c);
}
```

## for...in (over an object's keys)
```js
const user = { name: "Asha", age: 21 };
for (const key in user) {
  console.log(key, user[key]);
}
```

## break and continue
```js
for (let i = 1; i <= 10; i++) {
  if (i % 2 === 0) continue;
  if (i > 7) break;
  console.log(i);   // 1 3 5 7
}
```

## Practice
1. Log every even number from 2 to 20.
2. Add up the numbers 1 to 100 with a loop.
3. Count the vowels in a word with `for...of`.

## Week 5 checklist
- I can add JavaScript to a page and use the console.
- I know `let` and `const`, the data types and template literals.
- I can write conditions and loops.
