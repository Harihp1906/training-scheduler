=== Functions ===
A **function** is a reusable block of code.

## Function declaration
```js
function greet(name) {
  return `Hello, ${name}!`;
}
console.log(greet("Asha"));
```

## Function expression and arrow function
```js
const square = function (x) {
  return x * x;
};

const cube = (x) => x * x * x;            // arrow function with an implicit return
const add = (a, b) => a + b;
const sayHi = () => console.log("Hi!");
```

## Default parameters
```js
function price(amount, gst = 0.18) {
  return amount * (1 + gst);
}
price(1000);        // 1180
price(1000, 0.05);  // 1050
```

## Rest parameters
```js
const total = (...nums) => nums.reduce((s, n) => s + n, 0);
total(1, 2, 3, 4);  // 10
```

## Scope
Variables declared inside a function exist only inside it:

```js
function test() {
  const secret = 42;
}
// console.log(secret);  // ReferenceError
```

## Functions as values
A function can be passed to another function. This is called a **callback**:

```js
setTimeout(() => console.log("2 seconds passed"), 2000);
```

## Practice
1. Write `isEven(n)` as an arrow function.
2. Write `celsiusToF(c)` and use it in a loop.
3. Write `average(...nums)`.

=== Arrays ===
An **array** is an ordered list of values.

```js
const fruits = ["apple", "banana", "mango"];

console.log(fruits[0]);        // apple
console.log(fruits.length);    // 3
console.log(fruits.at(-1));    // mango
```

## Adding and removing
```js
fruits.push("kiwi");        // add to the end
fruits.pop();               // remove from the end
fruits.unshift("grape");    // add to the start
fruits.shift();             // remove from the start
fruits.splice(1, 1);        // remove 1 item at index 1
```

## Finding items
```js
fruits.includes("mango");   // true
fruits.indexOf("mango");    // its position, or -1
```

## Joining and slicing
```js
const all = fruits.concat(["papaya"]);
const firstTwo = all.slice(0, 2);
console.log(all.join(", "));
```

## Spread and destructuring
```js
const more = [...fruits, "orange"];
const [first, second] = fruits;
```

## Sorting
```js
const nums = [40, 5, 100, 25];
nums.sort((a, b) => a - b);   // [5, 25, 40, 100]
```

> Without a compare function, `sort()` sorts numbers as text, which puts 100 before 25!

## Practice
1. Make a list of 5 subjects, add one, remove the first and log the result.
2. Sort an array of marks from highest to lowest.
3. Check whether `"CSS"` is in a list of skills.

=== Objects ===
An **object** stores related data as **key: value** pairs.

```js
const student = {
  name: "Asha",
  age: 21,
  skills: ["HTML", "CSS"],
  address: { city: "Chennai", pin: "600001" },
  greet() {
    return `Hi, I'm ${this.name}`;
  },
};

console.log(student.name);           // dot notation
console.log(student["age"]);         // bracket notation
console.log(student.address.city);
console.log(student.greet());
```

## Adding, changing and deleting
```js
student.email = "asha@mail.com";
student.age = 22;
delete student.email;
```

## Looping
```js
for (const [key, value] of Object.entries(student)) {
  console.log(key, value);
}
Object.keys(student);    // ["name", "age", ...]
```

## Destructuring and spread
```js
const { name, age } = student;
const copy = { ...student, age: 23 };
```

## An array of objects
This is the shape most real data comes in:

```js
const courses = [
  { title: "HTML", weeks: 2 },
  { title: "CSS", weeks: 2 },
  { title: "JS", weeks: 4 },
];
courses.forEach(c => console.log(`${c.title}: ${c.weeks} weeks`));
```

## JSON
```js
const text = JSON.stringify(student);   // object to text
const back = JSON.parse(text);          // text to object
```

## Practice
1. Create a `book` object with a method `describe()`.
2. Make an array of 3 products and log the most expensive one.
3. Turn an object into JSON and back again.

=== Array methods ===
These methods are used everywhere in modern JavaScript.

```js
const marks = [45, 82, 67, 90, 38];
```

## forEach: do something with each item
```js
marks.forEach((m, i) => console.log(i, m));
```

## map: transform each item into a new array
```js
const curved = marks.map(m => m + 5);
```

## filter: keep the items that match
```js
const passed = marks.filter(m => m >= 50);   // [82, 67, 90]
```

## reduce: combine everything into one value
```js
const total = marks.reduce((sum, m) => sum + m, 0);   // 322
```

## find and findIndex
```js
const firstHigh = marks.find(m => m > 80);   // 82
```

## some and every
```js
marks.some(m => m < 40);    // true
marks.every(m => m > 30);   // true
```

## Chaining them together
```js
const students = [
  { name: "Asha", marks: 91 },
  { name: "Ravi", marks: 48 },
  { name: "Meena", marks: 77 },
];

const passedNames = students
  .filter(s => s.marks >= 50)
  .map(s => s.name.toUpperCase());

console.log(passedNames);   // ["ASHA", "MEENA"]
```

## Practice
1. Use `map` to add 18% tax to a list of prices.
2. Use `filter` and `map` to get the names of the products under ₹500.
3. Use `reduce` to count how many times each word appears in an array of words.

=== Week 6 practice: quiz logic ===
This week's project uses functions, arrays, objects and array methods to build the **logic** of a quiz app. Next week you'll connect it to the page.

## The data
```js
const questions = [
  { q: "Which tag makes the largest heading?", options: ["<h6>", "<h1>", "<head>"], answer: 1 },
  { q: "Which property changes text colour?", options: ["color", "font", "background"], answer: 0 },
  { q: "Which keyword declares a constant?", options: ["let", "var", "const"], answer: 2 },
];
```

## The functions
```js
function checkAnswer(question, choice) {
  return question.answer === choice;
}

function score(answers) {
  return answers.filter((choice, i) => checkAnswer(questions[i], choice)).length;
}

function grade(points, total) {
  const pct = (points / total) * 100;
  if (pct === 100) return "Perfect! 🏆";
  if (pct >= 60) return "Good job! 👍";
  return "Keep practising 💪";
}

// test in the console
const myAnswers = [1, 0, 1];
const pts = score(myAnswers);
console.log(`Score: ${pts}/${questions.length} - ${grade(pts, questions.length)}`);
```

```output
Score: 2/3 - Good job! 👍
```

## Show each question in the console
```js
questions.forEach((item, i) => {
  console.log(`Q${i + 1}. ${item.q}`);
  item.options.forEach((opt, j) => console.log(`   ${j + 1}) ${opt}`));
});
```

## Challenges
1. Add 3 more questions.
2. Shuffle the questions with `sort(() => Math.random() - 0.5)`.
3. Return a list of the questions the user got wrong, with the correct answers.

## Week 6 checklist
- I can write functions and arrow functions.
- I can work with arrays and objects.
- I can use `map`, `filter`, `reduce` and `find`.
