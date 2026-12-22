=== Data types and type conversion ===
Every value in Python has a **type**. The type decides what you can do with the value.

## Built-in types you'll use most
- `str`: text, for example `"hello"`
- `int`: whole numbers, for example `42`
- `float`: decimal numbers, for example `3.14`
- `bool`: `True` or `False`
- `list`, `tuple`, `dict`, `set`: collections of values (Weeks 5 and 6)

Use `type()` to check a value's type:

```python
print(type("Asha"))
print(type(21))
print(type(1.62))
print(type(True))
```

```output
<class 'str'>
<class 'int'>
<class 'float'>
<class 'bool'>
```

## Converting between types
```python
x = int("10")      # text to whole number
y = float(7)       # whole number to decimal
z = str(99)        # number to text
w = int(9.8)       # decimal to whole number (cuts off the decimal part)

print(x + 5, y, z + "!", w)
```

```output
15 7.0 99! 9
```

## Why conversion matters
You can't add text and a number:

```python
age = 21
print("Age: " + age)
```

```output
TypeError: can only concatenate str (not "int") to str
```

Fix it by converting the number to text: `"Age: " + str(age)`.

## Practice
1. Create one variable of each type (`str`, `int`, `float`, `bool`) and print its `type()`.
2. Convert `"3.5"` to a float, double it, and print the result.
3. What does `int("hello")` do? Try it and read the error.

=== Numbers and math operators ===
Python works like a powerful calculator.

## Arithmetic operators
```python
a = 17
b = 5

print(a + b)    # 22  addition
print(a - b)    # 12  subtraction
print(a * b)    # 85  multiplication
print(a / b)    # 3.4 division (always gives a float)
print(a // b)   # 3   floor division (whole part only)
print(a % b)    # 2   remainder (modulus)
print(a ** 2)   # 289 power
```

## Order of operations
Python follows the usual maths rules: brackets first, then powers, then `* / // %`, then `+ -`.

```python
print(2 + 3 * 4)     # 14
print((2 + 3) * 4)   # 20
```

## Assignment shortcuts
```python
score = 10
score += 5    # same as score = score + 5
score *= 2    # same as score = score * 2
print(score)  # 30
```

## Helpful built-in functions
```python
print(abs(-7))          # 7
print(round(3.14159, 2))# 3.14
print(max(4, 9, 2))     # 9
print(min(4, 9, 2))     # 2
```

> `%` is very useful: `n % 2 == 0` tells you whether a number is even.

## Practice
1. Work out the area and perimeter of a rectangle that is 12 by 7.
2. Convert 135 minutes into hours and minutes using `//` and `%`.
3. Calculate 18% GST on a price of 2500 and round the total to 2 decimals.

=== Strings ===
A **string** is text. Strings go inside single or double quotes.

```python
first = "Asha"
last = 'Kumar'
full = first + " " + last   # joining is called concatenation
print(full)
print(len(full))            # number of characters
```

```output
Asha Kumar
10
```

## Multi-line strings
```python
message = """Dear student,
Welcome to the Python course!"""
print(message)
```

## Indexing and slicing
Each character has a position, starting at **0**:

```python
word = "Python"
print(word[0])     # P
print(word[-1])    # n  (negative counts from the end)
print(word[0:3])   # Pyt (from 0 up to, but not including, 3)
print(word[2:])    # thon
print(word[::-1])  # nohtyP (reversed)
```

## Strings can't be changed
Strings are **immutable**: you can't change a single character in place. Build a new string instead:

```python
word = "Java"
word = "L" + word[1:]
print(word)   # Lava
```

## Checking for text
```python
print("Py" in "Python")    # True
print("z" not in "Python") # True
```

## Practice
1. Store your full name and print its first letter, its last letter and its length.
2. Print the word `"programming"` backwards.
3. Take `"2026-12-22"` and use slicing to print the year, the month and the day separately.

=== String methods and f-strings ===
A **method** is a function that belongs to a value. You call it with a dot.

## Common string methods
```python
text = "  Hello, Python World  "

print(text.upper())          # "  HELLO, PYTHON WORLD  "
print(text.lower())          # "  hello, python world  "
print(text.strip())          # "Hello, Python World"
print(text.replace("World", "Learners"))
print(text.strip().split(", "))   # ['Hello', 'Python World']
print(text.count("o"))       # 3
print(text.strip().startswith("Hello"))  # True
```

Methods return a **new** string. The original string doesn't change.

## f-strings
An **f-string** puts variables straight into text. Put `f` before the quotes and the variable names inside `{ }`:

```python
name = "Ravi"
marks = 87.456

print(f"{name} scored {marks} marks")
print(f"Rounded: {marks:.1f}")
print(f"Next year {name} will be {20 + 1}")
```

```output
Ravi scored 87.456 marks
Rounded: 87.5
Next year Ravi will be 21
```

## Lining up columns
```python
print(f"{'Item':<10}{'Price':>8}")
print(f"{'Pen':<10}{25:>8}")
print(f"{'Notebook':<10}{60:>8}")
```

```output
Item         Price
Pen             25
Notebook        60
```

## Practice
1. Ask for nothing yet. Just turn `"   python is AWESOME  "` into `"Python is awesome"`.
2. Use an f-string to print: `Asha has completed 3 of 8 weeks (37.5%)`.
3. Count how many times the letter `a` appears in `"banana bandana"`.

=== User input and a mini calculator ===
`input()` lets your program ask the user a question. It always returns **text**, so convert it when you need a number.

```python
name = input("What is your name? ")
print(f"Nice to meet you, {name}!")
```

```output
What is your name? Asha
Nice to meet you, Asha!
```

## Reading numbers
```python
age = int(input("Your age: "))
print(f"In 5 years you will be {age + 5}")
```

> If the user types something that isn't a number, `int()` raises an error. You'll learn to handle errors in Week 7.

## Weekly project: mini calculator
Build `calculator.py`. It asks for two numbers and prints every result:

```python
print("=== Mini Calculator ===")
a = float(input("First number: "))
b = float(input("Second number: "))

print(f"{a} + {b} = {a + b}")
print(f"{a} - {b} = {a - b}")
print(f"{a} x {b} = {a * b}")
print(f"{a} / {b} = {a / b:.2f}")
print(f"{a} to the power {b} = {a ** b}")
```

```output
=== Mini Calculator ===
First number: 8
Second number: 2
8.0 + 2.0 = 10.0
8.0 - 2.0 = 6.0
8.0 x 2.0 = 16.0
8.0 / 2.0 = 4.00
8.0 to the power 2.0 = 64.0
```

## Challenges
1. A tip calculator: ask for the bill amount and the tip percentage, then print the tip and the total.
2. A temperature converter: ask for Celsius and print Fahrenheit (`F = C * 9/5 + 32`).
3. Ask for a full name and print the initials, for example `Asha Kumar` becomes `A.K.`

## Week 2 checklist
- I know the main data types and how to convert between them.
- I can use all the math operators.
- I can slice strings and use string methods.
- I can format output with f-strings and read input with `input()`.
