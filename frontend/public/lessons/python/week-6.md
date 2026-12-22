=== Sets ===
A **set** is an unordered collection that holds **no duplicate values**. You write it with curly brackets.

```python
tags = {"python", "code", "python", "fun"}
print(tags)          # the duplicate is removed
print(len(tags))     # 3
print("code" in tags)
```

```output
{'fun', 'python', 'code'}
3
True
```

> Sets have no order, so you can't use `tags[0]`.

## Adding and removing
```python
tags.add("beginner")
tags.discard("fun")   # no error if the item is missing
print(tags)
```

## Removing duplicates from a list
```python
emails = ["a@x.com", "b@x.com", "a@x.com"]
unique = list(set(emails))
print(unique)
```

## Set maths
```python
python_class = {"Asha", "Ravi", "Meena"}
java_class = {"Ravi", "Kiran"}

print(python_class | java_class)   # union: in either class
print(python_class & java_class)   # intersection: in both
print(python_class - java_class)   # difference: only in Python
```

```output
{'Asha', 'Ravi', 'Meena', 'Kiran'}
{'Ravi'}
{'Asha', 'Meena'}
```

## Practice
1. Find the unique letters in the word `"mississippi"`.
2. Given two lists of hobbies, print the hobbies the two friends share.
3. Count how many different words are in a sentence (use `.split()` and `set`).

=== Dictionaries ===
A **dictionary** stores data as **key: value** pairs, like a word and its meaning in a real dictionary.

```python
student = {
    "name": "Asha",
    "age": 21,
    "course": "Python",
}

print(student["name"])
print(student.get("city", "Unknown"))   # a safe lookup with a default value
```

```output
Asha
Unknown
```

## Adding and changing
```python
student["age"] = 22          # change
student["city"] = "Chennai"  # add a new key
print(student)
```

## Removing
```python
del student["city"]
age = student.pop("age")
print(student, age)
```

## Rules
- Keys must be unique. Writing to an existing key replaces its value.
- Keys must be unchangeable types: strings, numbers or tuples.
- Values can be anything, even lists or other dictionaries.

```python
course = {
    "title": "Python",
    "weeks": 8,
    "topics": ["variables", "loops", "functions"],
}
print(course["topics"][1])   # loops
```

## Practice
1. Create a dictionary for a book with a title, an author and a year, then print each value.
2. Add a `"price"` key and then change the year.
3. Use `.get()` to look up a key that doesn't exist, with a friendly default value.

=== Looping and changing dictionaries ===
## Looping
```python
scores = {"Asha": 91, "Ravi": 84, "Meena": 77}

for name in scores:                 # keys
    print(name)

for score in scores.values():       # values
    print(score)

for name, score in scores.items():  # both
    print(f"{name}: {score}")
```

## Useful methods
```python
print(scores.keys())     # dict_keys(['Asha', 'Ravi', 'Meena'])
print(len(scores))       # 3
scores.update({"Kiran": 88, "Ravi": 86})
print(scores)
```

## Counting with a dictionary
This is a very common pattern:

```python
sentence = "the cat and the dog and the bird"
counts = {}
for word in sentence.split():
    counts[word] = counts.get(word, 0) + 1
print(counts)
```

```output
{'the': 3, 'cat': 1, 'and': 2, 'dog': 1, 'bird': 1}
```

## Dictionary comprehension
```python
squares = {n: n * n for n in range(1, 6)}
passed = {name: s for name, s in scores.items() if s >= 85}
print(squares)
print(passed)
```

## A list of dictionaries
```python
students = [
    {"name": "Asha", "marks": 91},
    {"name": "Ravi", "marks": 84},
]
for s in students:
    print(s["name"], s["marks"])
```

## Practice
1. Count how many times each letter appears in `"programming"`.
2. Print the student with the highest score from a scores dictionary.
3. Make a phone book with a dictionary and let the user search for a name.

=== Writing functions ===
A **function** is a named block of code that runs when you call it. Functions let you reuse code instead of repeating it, and they split big programs into small parts.

```python
def greet():
    print("Hello!")
    print("Welcome to Python.")

greet()
greet()
```

## Parameters
Functions can take input values, called **parameters**:

```python
def greet(name):
    print(f"Hello, {name}!")

greet("Ravi")
greet("Meena")
```

```output
Hello, Ravi!
Hello, Meena!
```

## Returning a value
`return` sends a result back to whoever called the function:

```python
def area(width, height):
    return width * height

room = area(4, 5)
print(room)            # 20
print(area(2, 3) * 2)  # 12
```

A function with no `return` gives back `None`.

## Docstrings
Describe what a function does in a string on its first line:

```python
def is_even(n):
    """Return True if n is even."""
    return n % 2 == 0
```

## Practice
1. Write `square(n)` that returns n × n.
2. Write `is_adult(age)` that returns `True` or `False`.
3. Write `count_vowels(text)` and test it on three words.

=== Function arguments and return values ===
## Default values
```python
def power(base, exp=2):
    return base ** exp

print(power(5))       # 25: uses the default
print(power(2, 10))   # 1024
```

## Keyword arguments
Name the arguments when you call the function, and the order doesn't matter:

```python
def describe(name, course, weeks):
    print(f"{name} is studying {course} for {weeks} weeks")

describe(course="Python", weeks=8, name="Asha")
```

## Returning several values
```python
def stats(numbers):
    return min(numbers), max(numbers), sum(numbers) / len(numbers)

low, high, avg = stats([4, 8, 15, 16, 23, 42])
print(low, high, round(avg, 2))
```

```output
4 42 18.0
```

## Any number of arguments
```python
def total(*nums):
    return sum(nums)

print(total(1, 2, 3, 4))   # 10

def profile(**info):
    for key, value in info.items():
        print(f"{key}: {value}")

profile(name="Ravi", city="Madurai")
```

## Functions calling functions
```python
def celsius_to_f(c):
    return c * 9 / 5 + 32

def report(city, c):
    print(f"{city}: {c}°C = {celsius_to_f(c):.1f}°F")

report("Chennai", 33)
```

## Practice
1. Write `bill(amount, tip=10)` that returns the total including the tip percentage.
2. Write `min_max(nums)` that returns both values, and unpack the result.
3. Write `average(*nums)` that works for any number of arguments.
