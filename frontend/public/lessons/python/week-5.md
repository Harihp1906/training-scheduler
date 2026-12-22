=== Lists ===
A **list** stores many values in one variable. Lists are ordered, changeable and allow duplicates. You write them with square brackets.

```python
fruits = ["apple", "banana", "mango"]
marks = [78, 92, 65, 88]
mixed = ["Asha", 21, True]

print(fruits)
print(len(marks))
```

```output
['apple', 'banana', 'mango']
4
```

## Accessing items
Indexing works just like it does for strings:

```python
print(fruits[0])     # apple
print(fruits[-1])    # mango
print(marks[1:3])    # [92, 65]
```

## Changing items
```python
fruits[1] = "orange"
print(fruits)   # ['apple', 'orange', 'mango']
```

## Checking membership
```python
if "mango" in fruits:
    print("We have mangoes!")
```

## Useful functions
```python
print(sum(marks))            # 323
print(max(marks), min(marks))# 92 65
print(sorted(marks))         # [65, 78, 88, 92]
```

## Practice
1. Make a list of 5 cities and print the first, the last and the middle one.
2. Replace the second city with a new one and print the list.
3. Make a list of 6 temperatures and print the highest, the lowest and the average.

=== List methods ===
Lists come with methods for adding, removing and organising items.

## Adding items
```python
cart = ["pen", "book"]
cart.append("bag")          # add to the end
cart.insert(0, "pencil")    # add at a position
cart.extend(["eraser", "ruler"])  # add several items
print(cart)
```

```output
['pencil', 'pen', 'book', 'bag', 'eraser', 'ruler']
```

## Removing items
```python
cart.remove("book")   # remove by value
last = cart.pop()     # remove and return the last item
first = cart.pop(0)   # remove by position
print(cart, last, first)
```

```output
['pen', 'bag', 'eraser'] ruler pencil
```

## Organising
```python
nums = [5, 2, 9, 1]
nums.sort()                # [1, 2, 5, 9]
nums.sort(reverse=True)    # [9, 5, 2, 1]
nums.reverse()             # [1, 2, 5, 9]
print(nums.index(5))       # 2
print(nums.count(9))       # 1
```

## Copying a list
```python
a = [1, 2, 3]
b = a          # NOT a copy: both names point to the same list
c = a.copy()   # a real copy
a.append(4)
print(b, c)    # [1, 2, 3, 4] [1, 2, 3]
```

> `list.sort()` changes the list in place and returns `None`. `sorted(list)` returns a new sorted list.

## Practice
1. Start with an empty shopping list, add 4 items, remove one and print the final list.
2. Sort a list of names alphabetically, then in reverse order.
3. Remove every `0` from `[3, 0, 5, 0, 0, 7]`. Hint: use a while loop with `0 in nums`.

=== Looping lists and list comprehensions ===
## Looping through a list
```python
students = ["Asha", "Ravi", "Meena"]
for s in students:
    print("Hello,", s)
```

## Index and value together
```python
for i, s in enumerate(students, start=1):
    print(f"{i}. {s}")
```

```output
1. Asha
2. Ravi
3. Meena
```

## Building a list in a loop
```python
squares = []
for n in range(1, 6):
    squares.append(n * n)
print(squares)   # [1, 4, 9, 16, 25]
```

## List comprehensions
A comprehension does the same thing in one line:

```python
squares = [n * n for n in range(1, 6)]
evens = [n for n in range(20) if n % 2 == 0]
upper_names = [s.upper() for s in students]

print(squares)
print(evens)
print(upper_names)
```

```output
[1, 4, 9, 16, 25]
[0, 2, 4, 6, 8, 10, 12, 14, 16, 18]
['ASHA', 'RAVI', 'MEENA']
```

## Two lists together with zip()
```python
names = ["Asha", "Ravi"]
scores = [91, 84]
for name, score in zip(names, scores):
    print(name, score)
```

## Practice
1. From `[45, 82, 67, 90, 38]`, use a comprehension to make a list of the marks that are 60 or above.
2. Turn `["apple", "kiwi", "banana"]` into a list of word lengths.
3. Use `zip` to print each product next to its price from two lists.

=== Tuples ===
A **tuple** is like a list, but it **cannot be changed** after you create it. You write it with round brackets.

```python
point = (10, 20)
colours = ("red", "green", "blue")

print(point[0])      # 10
print(colours[-1])   # blue
print(len(colours))  # 3
```

## Why use tuples?
- To protect data that should never change, such as coordinates or days of the week.
- Tuples are slightly faster than lists.
- Tuples can be dictionary keys (next week).

```python
colours[0] = "yellow"
```

```output
TypeError: 'tuple' object does not support item assignment
```

## Unpacking
Put each value into its own variable:

```python
student = ("Asha", 21, "Python")
name, age, course = student
print(name, age, course)
```

## A one-item tuple needs a comma
```python
single = ("hello",)   # tuple
not_tuple = ("hello") # just a string
```

## Returning several values
Functions often return tuples. You'll write your own functions in Week 6.

```python
nums = [4, 8, 1]
low, high = min(nums), max(nums)
print(low, high)
```

## Practice
1. Create a tuple of the 7 days of the week and print the weekend days with slicing.
2. Unpack `("Ravi", "Java", 84)` into three variables and print a sentence.
3. Count how many times `3` appears in `(1, 3, 3, 5, 3)` using `.count()`.

=== Week 5 practice: to-do list ===
This week's project is a menu-driven to-do list app built with lists and loops.

## The task
Write `todo.py`, which shows a menu again and again until the user quits:

```output
=== TO-DO LIST ===
1. View tasks
2. Add task
3. Mark task done
4. Delete task
5. Quit
Choose: 2
New task: Finish Python week 5
Added!
```

## A sample solution
```python
tasks = []
done = []

while True:
    print("\n=== TO-DO LIST ===")
    print("1. View tasks\n2. Add task\n3. Mark task done\n4. Delete task\n5. Quit")
    choice = input("Choose: ")

    if choice == "1":
        if not tasks:
            print("No tasks yet.")
        for i, task in enumerate(tasks, start=1):
            mark = "✓" if task in done else " "
            print(f"{i}. [{mark}] {task}")
    elif choice == "2":
        tasks.append(input("New task: "))
        print("Added!")
    elif choice == "3":
        n = int(input("Task number: "))
        if 1 <= n <= len(tasks):
            done.append(tasks[n - 1])
    elif choice == "4":
        n = int(input("Task number: "))
        if 1 <= n <= len(tasks):
            removed = tasks.pop(n - 1)
            if removed in done:
                done.remove(removed)
            print("Deleted:", removed)
    elif choice == "5":
        print("Goodbye!")
        break
    else:
        print("Please choose 1-5.")
```

## Challenges
1. Show "3 of 5 tasks done" at the top of the list.
2. Add an option that clears all completed tasks.
3. Don't allow duplicate tasks.

## Week 5 checklist
- I can create, read and change lists.
- I know the common list methods.
- I can write list comprehensions.
- I know when to use a tuple instead of a list.
