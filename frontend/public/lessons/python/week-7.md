=== Scope and lambda functions ===
## Scope
**Scope** decides where a variable can be used.

- A variable created **inside** a function is **local**. It exists only inside that function.
- A variable created **outside** every function is **global**. It can be read anywhere.

```python
course = "Python"        # global

def show():
    level = "Beginner"   # local
    print(course, level)

show()
print(level)
```

```output
Python Beginner
NameError: name 'level' is not defined
```

> Pass values into functions as parameters and get results out with `return`. It's much clearer than using the `global` keyword.

## Lambda functions
A **lambda** is a tiny function with no name, written on one line:

```python
double = lambda x: x * 2
add = lambda a, b: a + b
print(double(5), add(3, 4))   # 10 7
```

Lambdas are most useful as an argument to another function:

```python
students = [("Asha", 91), ("Ravi", 84), ("Meena", 95)]
students.sort(key=lambda s: s[1], reverse=True)
print(students)

nums = [1, 2, 3, 4, 5, 6]
evens = list(filter(lambda n: n % 2 == 0, nums))
squares = list(map(lambda n: n * n, nums))
print(evens, squares)
```

```output
[('Meena', 95), ('Asha', 91), ('Ravi', 84)]
[2, 4, 6] [1, 4, 9, 16, 25, 36]
```

## Practice
1. Show a local variable causing a `NameError` outside its function.
2. Sort a list of words by their length using `key=lambda`.
3. Use `map` and a lambda to add 18% tax to a list of prices.

=== Modules: math, random and datetime ===
A **module** is a file of ready-made code you can use. Python comes with many built-in modules, known as the *standard library*.

## math
```python
import math

print(math.sqrt(49))       # 7.0
print(math.pi)             # 3.141592653589793
print(math.ceil(4.2))      # 5
print(math.floor(4.8))     # 4
```

## random
```python
import random

print(random.randint(1, 6))               # a dice roll
print(random.choice(["red", "green"]))    # a random item
cards = [1, 2, 3, 4, 5]
random.shuffle(cards)
print(cards)
```

## datetime
```python
from datetime import date, datetime

today = date.today()
print(today)
print(today.year)

now = datetime.now()
print(now.strftime("%d-%m-%Y %H:%M"))

exam = date(2027, 3, 15)
print("Days to exam:", (exam - today).days)
```

## Ways to import
```python
import math                 # use math.sqrt
from math import sqrt       # use sqrt directly
import datetime as dt       # a shorter name
```

## Your own module
Save functions in `helpers.py`, then `import helpers` from another file in the same folder.

## Installing packages with pip
Other people's packages are installed with `pip`:

```bash
pip install requests
```

## Practice
1. Print the area of a circle with radius 7 using `math.pi`.
2. Simulate 10 dice rolls and print how many of them were sixes.
3. Ask for a birth year and print the age, using `date.today().year`.

=== Handling errors with try and except ===
Errors that happen while a program runs are called **exceptions**. If you don't handle them, the program crashes.

```python
age = int(input("Age: "))
```

```output
Age: twenty
ValueError: invalid literal for int() with base 10: 'twenty'
```

## try and except
```python
try:
    age = int(input("Age: "))
    print(f"Next year you will be {age + 1}")
except ValueError:
    print("Please enter a number.")
```

## Several kinds of error
```python
try:
    a = int(input("a: "))
    b = int(input("b: "))
    print(a / b)
except ValueError:
    print("Numbers only, please.")
except ZeroDivisionError:
    print("You can't divide by zero.")
```

## else and finally
- `else` runs if **no** error happened.
- `finally` **always** runs, which makes it useful for clean-up.

```python
try:
    n = int("42")
except ValueError:
    print("Bad number")
else:
    print("Converted:", n)
finally:
    print("Finished")
```

## Asking again until the input is valid
```python
while True:
    try:
        marks = int(input("Marks (0-100): "))
        if 0 <= marks <= 100:
            break
        print("Out of range.")
    except ValueError:
        print("That's not a number.")
```

## Common exceptions
`ValueError`, `TypeError`, `ZeroDivisionError`, `IndexError`, `KeyError`, `FileNotFoundError`

## Practice
1. Make the mini calculator from Week 2 safe against bad input and dividing by zero.
2. Ask for a list position and handle `IndexError`.
3. Write a function `get_number(prompt)` that keeps asking until it gets a valid number.

=== Reading files ===
Programs often need to read data that is saved in files. Python's `open()` function does this.

Create a file `notes.txt` with a few lines of text, then:

```python
with open("notes.txt", "r") as f:
    content = f.read()
print(content)
```

The `with` block closes the file for you automatically when it ends.

## Reading line by line
```python
with open("notes.txt") as f:
    for line in f:
        print(line.strip())   # strip() removes the newline at the end
```

## Reading all lines into a list
```python
with open("notes.txt") as f:
    lines = f.readlines()
print(len(lines), "lines")
```

## Reading a CSV file
For a `marks.csv` file like this:

```text
name,marks
Asha,91
Ravi,84
```

```python
import csv

with open("marks.csv") as f:
    reader = csv.DictReader(f)
    for row in reader:
        print(row["name"], int(row["marks"]))
```

## When the file is missing
```python
try:
    with open("missing.txt") as f:
        print(f.read())
except FileNotFoundError:
    print("File not found.")
```

## Practice
1. Read a text file and print how many lines and words it has.
2. Read `marks.csv` and print the average mark.
3. Print only the lines of a file that contain the word `"Python"`.

=== Writing files ===
## Write mode
`"w"` creates the file, or **replaces** everything in it if it already exists:

```python
with open("output.txt", "w") as f:
    f.write("Line one\n")
    f.write("Line two\n")
```

## Append mode
`"a"` adds text to the end of the file and keeps what's already there:

```python
with open("log.txt", "a") as f:
    f.write("User logged in\n")
```

## File modes
- `"r"`: read (the default)
- `"w"`: write. Replaces the old contents.
- `"a"`: append to the end
- `"x"`: create a new file. Fails if it already exists.

## Writing a list
```python
tasks = ["Study", "Exercise", "Read"]
with open("tasks.txt", "w") as f:
    for t in tasks:
        f.write(t + "\n")
```

## Saving data as JSON
**JSON** saves lists and dictionaries in a file and loads them back unchanged:

```python
import json

data = {"name": "Asha", "scores": [91, 88]}

with open("data.json", "w") as f:
    json.dump(data, f, indent=2)

with open("data.json") as f:
    loaded = json.load(f)
print(loaded["scores"])
```

```output
[91, 88]
```

## Practice
1. Ask the user for 3 goals and save them to `goals.txt`.
2. Write a diary program that appends today's date and a note each time it runs.
3. Save your Week 5 to-do list to a JSON file and load it again when the program starts.
