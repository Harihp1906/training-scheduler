=== while loops ===
A **loop** repeats code. A `while` loop keeps running for as long as its condition is `True`.

```python
count = 1
while count <= 5:
    print("Count:", count)
    count += 1
print("Done!")
```

```output
Count: 1
Count: 2
Count: 3
Count: 4
Count: 5
Done!
```

## Three parts of a while loop
1. **Start:** create the variable (`count = 1`).
2. **Condition:** check it (`count <= 5`).
3. **Update:** change it (`count += 1`). Forget this and the loop never ends!

> If your program gets stuck in an endless loop, press **Ctrl + C** in the terminal to stop it.

## Loops that wait for the user
```python
password = ""
while password != "open123":
    password = input("Password: ")
print("Welcome in!")
```

## Adding up numbers
```python
total = 0
n = 1
while n <= 100:
    total += n
    n += 1
print("Sum of 1 to 100 =", total)
```

```output
Sum of 1 to 100 = 5050
```

## Practice
1. Print the numbers 10 down to 1, then "Happy New Year!"
2. Keep asking for numbers until the user types 0, then print their total.
3. Print the multiplication table of 7, from 7 x 1 up to 7 x 10.

=== for loops and range() ===
A `for` loop goes through each item in a sequence, one at a time.

```python
for letter in "Python":
    print(letter)
```

## range()
`range()` produces a sequence of numbers:

- `range(5)`: 0, 1, 2, 3, 4
- `range(1, 6)`: 1, 2, 3, 4, 5
- `range(0, 20, 5)`: 0, 5, 10, 15
- `range(10, 0, -1)`: 10, 9, … 1

```python
for i in range(1, 6):
    print(f"{i} x 3 = {i * 3}")
```

```output
1 x 3 = 3
2 x 3 = 6
3 x 3 = 9
4 x 3 = 12
5 x 3 = 15
```

## while or for?
- Use `for` when you know how many times to repeat, or you are going through a sequence.
- Use `while` when you repeat until something happens.

## Factorial
```python
n = 5
result = 1
for i in range(1, n + 1):
    result *= i
print(f"{n}! = {result}")
```

```output
5! = 120
```

## Practice
1. Print all the even numbers from 2 to 30.
2. Ask for a word and count how many vowels it contains.
3. Print the squares of the numbers 1 to 10 in one line, like `1 4 9 16 ...` (use `end=" "`).

=== break, continue and loop else ===
## break
`break` stops a loop immediately:

```python
for n in range(1, 100):
    if n * n > 50:
        print("First square above 50:", n * n)
        break
```

## continue
`continue` skips the rest of this round and moves on to the next one:

```python
for n in range(1, 11):
    if n % 3 == 0:
        continue
    print(n, end=" ")
```

```output
1 2 4 5 7 8 10
```

## else on a loop
A loop's `else` block runs only if the loop finished **without** a `break`. It's perfect for searching:

```python
n = int(input("Number: "))
for d in range(2, n):
    if n % d == 0:
        print(f"{n} is not prime (divisible by {d})")
        break
else:
    print(f"{n} is prime")
```

## A menu loop
```python
while True:
    choice = input("Type 'q' to quit: ")
    if choice == "q":
        break
    print("You typed", choice)
```

## Practice
1. Print the numbers 1 to 20, but skip the multiples of 4.
2. Ask for numbers until the user enters a negative one, then print how many positive numbers were entered.
3. Use the prime checker to print every prime number between 2 and 50.

=== Nested loops and patterns ===
A **nested loop** is a loop inside another loop. The inner loop runs completely for every round of the outer loop.

```python
for row in range(1, 4):
    for col in range(1, 4):
        print(f"({row},{col})", end=" ")
    print()   # new line after each row
```

```output
(1,1) (1,2) (1,3)
(2,1) (2,2) (2,3)
(3,1) (3,2) (3,3)
```

## Star patterns
```python
n = 5
for i in range(1, n + 1):
    print("*" * i)
```

```output
*
**
***
****
*****
```

## A pyramid
```python
n = 4
for i in range(1, n + 1):
    print(" " * (n - i) + "*" * (2 * i - 1))
```

```output
   *
  ***
 *****
*******
```

## Multiplication grid
```python
for i in range(1, 6):
    for j in range(1, 6):
        print(f"{i * j:4}", end="")
    print()
```

## Practice
1. Print an upside-down triangle of stars, 5 rows high.
2. Print a number triangle: `1`, then `1 2`, then `1 2 3`, up to 5 rows.
3. Print a 10 x 10 multiplication grid with neatly lined-up columns.

=== Week 4 practice: number guessing game ===
This week's project uses loops, conditions, `break` and the `random` module.

## The task
The computer picks a secret number from 1 to 100. The player guesses until they get it right. After each guess, the program says "Too high" or "Too low". At the end it shows how many tries it took.

## A sample solution
```python
import random

secret = random.randint(1, 100)
tries = 0
max_tries = 7

print("I'm thinking of a number between 1 and 100.")
print(f"You have {max_tries} tries.")

while tries < max_tries:
    guess = int(input("Your guess: "))
    tries += 1

    if guess < secret:
        print("Too low!")
    elif guess > secret:
        print("Too high!")
    else:
        print(f"🎉 Correct! You got it in {tries} tries.")
        break
else:
    print(f"Out of tries! The number was {secret}.")
```

## What's new
- `import random` loads Python's random-number module.
- `random.randint(1, 100)` picks a whole number from 1 to 100, including both ends.
- The `while ... else` shows the answer only when the player runs out of tries.

## Challenges
1. Say "Very close!" when the guess is within 5 of the secret number.
2. Let the player choose Easy (1–50), Medium (1–100) or Hard (1–500).
3. Ask "Play again? (y/n)" when the game ends, and keep track of the best score.

## Week 4 checklist
- I can write `while` and `for` loops.
- I know how to use `range()`.
- I can control loops with `break` and `continue`.
- I can write nested loops.
