=== Booleans and comparisons ===
A **boolean** has only two possible values: `True` or `False`. Every decision a program makes is based on a boolean.

## Comparison operators
```python
x = 10
print(x == 10)   # True   equal to
print(x != 5)    # True   not equal to
print(x > 20)    # False  greater than
print(x < 20)    # True   less than
print(x >= 10)   # True   greater than or equal to
print(x <= 9)    # False  less than or equal to
```

## Comparing text
```python
print("apple" == "apple")   # True
print("Apple" == "apple")   # False: case matters
print("a" < "b")            # True: alphabetical order
```

## Truthy and falsy values
When Python needs a boolean, it converts other values for you. These count as **False**: `0`, `0.0`, `""` (an empty string), `[]`, `{}` and `None`. Everything else counts as **True**.

```python
print(bool(0))        # False
print(bool("hello"))  # True
print(bool(""))       # False
```

> `=` gives a variable a value, and `==` compares two values. Mixing them up is the most common beginner mistake.

## Practice
1. Store your age and print whether it is greater than or equal to 18.
2. Check whether `"python"` equals `"Python"`. Then compare them again using `.lower()`.
3. Predict the output of `bool(" ")` (a space), then run it to check.

=== if and else ===
`if` runs code only when a condition is `True`. The code inside it must be **indented**.

```python
temperature = 34

if temperature > 30:
    print("It's hot today!")
    print("Drink plenty of water.")

print("Have a nice day.")   # always runs
```

```output
It's hot today!
Drink plenty of water.
Have a nice day.
```

## else
`else` runs when the condition is `False`:

```python
age = int(input("Enter your age: "))

if age >= 18:
    print("You can vote.")
else:
    print(f"You can vote in {18 - age} years.")
```

## Even or odd
```python
n = int(input("Number: "))
if n % 2 == 0:
    print("Even")
else:
    print("Odd")
```

## One-line if
For simple choices you can write a **conditional expression**:

```python
status = "pass" if 72 >= 40 else "fail"
print(status)
```

## Practice
1. Ask for a password and print "Access granted" only if it equals `"python123"`.
2. Ask for a number and say whether it is positive or not positive.
3. Ask for two numbers and print the bigger one, without using `max()`.

=== elif and nested if ===
Use `elif` ("else if") to check several conditions in order. Python runs the **first** branch that is true and skips the rest.

```python
marks = int(input("Marks: "))

if marks >= 90:
    grade = "A"
elif marks >= 75:
    grade = "B"
elif marks >= 60:
    grade = "C"
elif marks >= 40:
    grade = "D"
else:
    grade = "F"

print(f"Grade: {grade}")
```

```output
Marks: 78
Grade: B
```

## Nested if
You can put an `if` inside another `if`:

```python
age = 20
has_ticket = True

if age >= 18:
    if has_ticket:
        print("Enjoy the show!")
    else:
        print("Please buy a ticket.")
else:
    print("Sorry, adults only.")
```

> Deep nesting is hard to read. Often you can combine the conditions with `and` instead. That's tomorrow's lesson.

## match (Python 3.10+)
`match` is a neat way to compare one value against many options:

```python
day = "sat"
match day:
    case "sat" | "sun":
        print("Weekend")
    case _:
        print("Weekday")
```

## Practice
1. Ask for a temperature and print "Cold" (below 15), "Pleasant" (15–28) or "Hot" (above 28).
2. Ask for a month number (1–12) and print its season.
3. Electricity bill: the first 100 units cost 5 each and every unit above 100 costs 8. Print the bill for any number of units.

=== Logical operators ===
Combine conditions with `and`, `or` and `not`.

- `and`: True only if **both** sides are True
- `or`: True if **at least one** side is True
- `not`: flips True to False and False to True

```python
age = 22
is_student = True

if age >= 18 and is_student:
    print("Eligible for the student discount")

day = "Sunday"
if day == "Saturday" or day == "Sunday":
    print("Weekend!")

logged_in = False
if not logged_in:
    print("Please log in")
```

## Checking a range
Python lets you chain comparisons:

```python
marks = 85
if 80 <= marks <= 100:
    print("Distinction")
```

## Leap year example
A year is a leap year if it is divisible by 4 but not by 100, **or** if it is divisible by 400.

```python
year = int(input("Year: "))
if (year % 4 == 0 and year % 100 != 0) or year % 400 == 0:
    print("Leap year")
else:
    print("Not a leap year")
```

## Practice
1. Ask for a username and a password, and allow login only when both are correct.
2. A shop gives free delivery if the order is above 500 **or** the customer is a member. Write the check.
3. Write the leap year program, then test it with 2024, 1900 and 2000.

=== Week 3 practice: grade calculator ===
This week's project combines input, conversion, `if/elif/else` and logical operators.

## The task
Write `grades.py`. It should:
1. Ask for the student's name.
2. Ask for marks in three subjects, each out of 100.
3. Check that every mark is between 0 and 100.
4. Calculate the total and the average.
5. Print the grade, and say "PASS" only if **every** subject is 40 or above.

## Sample run
```output
Student name: Ravi
Maths: 82
Science: 74
English: 91
------------------------
Total   : 247 / 300
Average : 82.33
Grade   : B
Result  : PASS
```

## A sample solution
```python
name = input("Student name: ")
maths = int(input("Maths: "))
science = int(input("Science: "))
english = int(input("English: "))

if not (0 <= maths <= 100 and 0 <= science <= 100 and 0 <= english <= 100):
    print("Marks must be between 0 and 100.")
else:
    total = maths + science + english
    average = total / 3

    if average >= 90:
        grade = "A"
    elif average >= 75:
        grade = "B"
    elif average >= 60:
        grade = "C"
    else:
        grade = "D"

    passed = maths >= 40 and science >= 40 and english >= 40

    print("-" * 24)
    print(f"Total   : {total} / 300")
    print(f"Average : {average:.2f}")
    print(f"Grade   : {grade}")
    print(f"Result  : {'PASS' if passed else 'FAIL'}")
```

## Challenges
1. Add a fourth subject.
2. Print a special message for an average above 95.
3. Say which subject had the highest mark.

## Week 3 checklist
- I understand `True`, `False` and the comparison operators.
- I can write `if`, `elif` and `else` blocks.
- I can combine conditions with `and`, `or` and `not`.
