=== Introduction to Python ===
Welcome to Python! Over the next 8 weeks you will go from zero to writing your own programs. Plan on about **one hour a day, five days a week**: read the lesson, type every example yourself and finish the practice tasks.

## What is Python?
Python is a programming language, a way of giving instructions to a computer. It was created by Guido van Rossum and first released in 1991.

Python is popular because:
- it reads almost like English, so it is easy to learn
- it runs on Windows, macOS and Linux
- it has thousands of free libraries for almost every task

## What can you build with Python?
- **Websites and APIs**, with frameworks like Django and Flask
- **Automation**, such as renaming files, filling spreadsheets or sending emails
- **Data science and AI**, analysing data and training models
- **Games and tools**, from small scripts to desktop apps

## A first look
This is a complete Python program:

```python
print("Hello, World!")
```

```output
Hello, World!
```

Many other languages need several lines to print one sentence. Python needs one.

## How this course works
- **Weeks 1–2:** setup, variables, numbers and text
- **Weeks 3–4:** decisions and loops
- **Weeks 5–6:** lists, dictionaries and functions
- **Week 7:** modules, errors and files
- **Week 8:** classes and a final project

## Practice
1. Write down three tasks from your daily life or studies that a program could do for you.
2. Search for one well-known app that uses Python, and write one line about what it does.

=== Installing Python and VS Code ===
To write Python you need two things: the **Python interpreter**, which runs your code, and an **editor**, where you type it.

## Install Python
1. Download the latest version of Python 3 from python.org.
2. Run the installer. On Windows, tick **Add Python to PATH** before you click Install.
3. Open a terminal (Command Prompt, PowerShell or Terminal) and check the installation:

```bash
python --version
```

```output
Python 3.12.4
```

> On macOS and Linux the command may be `python3` instead of `python`.

## Install VS Code
1. Download Visual Studio Code from code.visualstudio.com and install it.
2. Open VS Code, go to the **Extensions** panel and install **Python**, made by Microsoft.
3. Create a folder called `python-course` and open it with **File → Open Folder**.

## The interactive shell
Type `python` in the terminal to open the **shell**. It runs each line as soon as you press Enter:

```python
>>> 2 + 3
5
>>> "hi" * 3
'hihihi'
>>> exit()
```

The shell is great for quick experiments. For real programs, save your code in a `.py` file.

## Practice
1. Install Python and VS Code, then check that `python --version` works.
2. Open the shell and work out `365 * 24` (the hours in a year).
3. Create the `python-course` folder you will use for the rest of the course.

=== Your first program ===
Create a file called `hello.py` in your course folder and type:

```python
print("Hello, World!")
print("I am learning Python.")
```

Run it from the terminal, or click the ▶ button in VS Code:

```bash
python hello.py
```

```output
Hello, World!
I am learning Python.
```

## print()
`print()` is a built-in **function**. It shows whatever you put between the brackets. Text must go inside quotes: `"double"` and `'single'` quotes both work.

```python
print("Python", "is", "fun")      # several values are separated by spaces
print("A", "B", "C", sep="-")     # choose your own separator
print("No new line", end=" ")
print("after this")
```

```output
Python is fun
A-B-C
No new line after this
```

## Comments
Anything after `#` is a **comment**. Python ignores it, so you can use comments to explain your code.

```python
# This program greets the user
print("Welcome!")  # comments can also come after code
```

## Indentation and errors
Python is strict about spaces at the start of a line. This program fails:

```python
 print("Hello")
```

```output
IndentationError: unexpected indent
```

Read error messages calmly. They tell you the line number and what went wrong.

## Practice
1. Print your name, your city and your favourite food on three separate lines.
2. Print `2026-12-22` using three `print` values and `sep="-"`.
3. Make a mistake on purpose (remove a quote or a bracket) and read the error message.

=== Variables ===
A **variable** is a name that stores a value, like a labelled box. You create one with `=`:

```python
name = "Asha"
age = 21
print(name)
print(age)
```

```output
Asha
21
```

## Changing a variable
A variable can be given a new value at any time:

```python
score = 10
score = score + 5
print(score)   # 15
```

## Several variables at once
```python
x, y, z = 1, 2, 3
a = b = 0
print(x, y, z, a, b)
```

```output
1 2 3 0 0
```

## Naming rules
- A name must start with a letter or `_`, never a number.
- A name can only contain letters, numbers and `_`.
- Names are case-sensitive: `age`, `Age` and `AGE` are three different variables.
- Keywords like `if`, `for` and `class` can't be used as names.

```python
student_name = "Ravi"   # good: snake_case, the Python style
studentName = "Ravi"    # works, but it isn't the usual Python style
2nd_name = "Ravi"       # error: starts with a number
```

## Joining text and variables
```python
city = "Chennai"
print("I live in", city)
print("I live in " + city)
```

> Choose names that describe the value: `total_marks` is much clearer than `t`.

## Practice
1. Create variables for your name, age and course, then print a sentence that uses all three.
2. Make `apples = 5`, add 3 to it and print the new value.
3. Swap two variables: start with `a = 1` and `b = 2`, and end with `a = 2` and `b = 1`. Hint: `a, b = b, a`.

=== Week 1 practice: personal info card ===
Great work finishing your first week! Today you'll combine everything you've learned so far: `print()`, comments and variables.

## The task
Write a program called `card.py` that prints a neat information card like this:

```output
==============================
        STUDENT CARD
==============================
Name    : Asha Kumar
Age     : 21
City    : Chennai
Course  : Python Programming
Goal    : Build my own website
==============================
```

## Step by step
1. Create a variable for each piece of information.
2. Print the border with `print("=" * 30)`. Multiplying text repeats it.
3. Print each line, using the variables.

## A sample solution
Try it yourself first, then compare with this:

```python
# Personal information card
name = "Asha Kumar"
age = 21
city = "Chennai"
course = "Python Programming"
goal = "Build my own website"

line = "=" * 30

print(line)
print("        STUDENT CARD")
print(line)
print("Name    :", name)
print("Age     :", age)
print("City    :", city)
print("Course  :", course)
print("Goal    :", goal)
print(line)
```

## Challenges
1. Add two more lines: your favourite language and your hobby.
2. Change the border to `*` and make it 40 characters wide.
3. Print the same card for a friend by changing only the variables.

## Week 1 checklist
- I can run a `.py` file.
- I can use `print()` with several values.
- I can write comments.
- I can create and change variables.
