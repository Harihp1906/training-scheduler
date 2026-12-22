=== Classes and objects ===
Python is an **object-oriented** language. A **class** is a blueprint, and an **object** is something built from that blueprint.

Think of a class as the plan of a car, and objects as the actual cars built from that plan. Each car has its own colour and speed, but they all share the same design.

```python
class Dog:
    pass

d1 = Dog()
d2 = Dog()
print(type(d1))
```

## Attributes
**Attributes** are the data that belongs to an object:

```python
class Student:
    school = "Training Scheduler Academy"   # class attribute, shared by all students

s1 = Student()
s1.name = "Asha"      # instance attribute
s2 = Student()
s2.name = "Ravi"

print(s1.name, s2.name)
print(s1.school)
```

```output
Asha Ravi
Training Scheduler Academy
```

## Why use classes?
- They keep data and the functions that work on it together.
- They make large programs easier to organise.
- Most libraries you'll use later are built from classes.

## Practice
1. Create a `Book` class and two book objects, each with a title and an author.
2. Add a class attribute `library = "City Library"` and print it from both objects.
3. Write one sentence on how a class differs from an object.

=== Methods and the __init__ constructor ===
## The constructor
`__init__` runs automatically when an object is created. Use it to set up the object's attributes:

```python
class Student:
    def __init__(self, name, course):
        self.name = name
        self.course = course
        self.completed = 0

s = Student("Asha", "Python")
print(s.name, s.course, s.completed)
```

`self` means "this object". It is always the first parameter of a method.

## Methods
A **method** is a function defined inside a class:

```python
class Student:
    def __init__(self, name, course):
        self.name = name
        self.course = course
        self.completed = 0

    def finish_lesson(self):
        self.completed += 1

    def introduce(self):
        return f"I'm {self.name}. I've finished {self.completed} {self.course} lessons."

s = Student("Asha", "Python")
s.finish_lesson()
s.finish_lesson()
print(s.introduce())
```

```output
I'm Asha. I've finished 2 Python lessons.
```

## __str__
`__str__` decides what `print(object)` shows:

```python
    def __str__(self):
        return f"Student({self.name})"
```

## Practice
1. Create a `BankAccount` class with `deposit()`, `withdraw()` and `show_balance()` methods.
2. Stop `withdraw()` from taking out more money than the balance.
3. Add a `__str__` method that prints the account holder's name and balance.

=== Inheritance ===
**Inheritance** lets a new class reuse an existing class and add to it.

- The **parent** class (also called the base class) shares its attributes and methods.
- The **child** class gets everything from the parent, and can add or change things.

```python
class Person:
    def __init__(self, name):
        self.name = name

    def greet(self):
        return f"Hello, I'm {self.name}"

class Teacher(Person):
    def __init__(self, name, subject):
        super().__init__(name)      # run the parent's __init__
        self.subject = subject

    def greet(self):                # override the parent's method
        return f"{super().greet()} and I teach {self.subject}"

class Learner(Person):
    pass

print(Teacher("Ravi", "Python").greet())
print(Learner("Asha").greet())
```

```output
Hello, I'm Ravi and I teach Python
Hello, I'm Asha
```

## Checking types
```python
t = Teacher("Ravi", "Python")
print(isinstance(t, Person))   # True
```

## Polymorphism
Different classes can have methods with the same name, so one loop can treat them all the same way:

```python
for p in [Teacher("Ravi", "Java"), Learner("Meena")]:
    print(p.greet())
```

## Practice
1. Create `Animal` with `speak()`, then `Dog` and `Cat` classes that override it.
2. Create `Vehicle(brand)` and `Car(brand, seats)`, using `super()`.
3. Put objects of different classes in one list and call the same method on each.

=== Final project part 1: contact book ===
Over the last two days you'll build a complete **contact book** application. It brings together everything from the course: classes, dictionaries, loops, functions, error handling and files.

## The features
1. Add a contact (name, phone, email)
2. View all contacts, sorted by name
3. Search by name
4. Delete a contact
5. Save contacts to a file, and load them when the program starts

## Today: the design and the data class
Plan the program before you write it. We'll use two classes:
- `Contact`: holds one person's details
- `ContactBook`: holds every contact and the actions you can take

```python
import json

class Contact:
    def __init__(self, name, phone, email=""):
        self.name = name
        self.phone = phone
        self.email = email

    def to_dict(self):
        return {"name": self.name, "phone": self.phone, "email": self.email}

    def __str__(self):
        return f"{self.name:15} {self.phone:12} {self.email}"


class ContactBook:
    def __init__(self, filename="contacts.json"):
        self.filename = filename
        self.contacts = {}
        self.load()

    def add(self, contact):
        self.contacts[contact.name.lower()] = contact

    def load(self):
        try:
            with open(self.filename) as f:
                for item in json.load(f):
                    self.add(Contact(**item))
        except FileNotFoundError:
            pass

    def save(self):
        with open(self.filename, "w") as f:
            json.dump([c.to_dict() for c in self.contacts.values()], f, indent=2)
```

`Contact(**item)` turns the dictionary's keys into the `name`, `phone` and `email` arguments.

## Your tasks today
1. Type the two classes above into `contacts.py`.
2. Add methods `search(name)` and `delete(name)` to `ContactBook`. `search` should return the contact, or `None` if there isn't one.
3. Test them with a few lines at the bottom of the file:

```python
book = ContactBook()
book.add(Contact("Asha", "9876500001", "asha@mail.com"))
print(book.search("asha"))
book.save()
```

=== Final project part 2: finish and next steps ===
Today you'll add the menu that turns the contact book into a complete program.

## The menu
```python
def main():
    book = ContactBook()

    while True:
        print("\n=== CONTACT BOOK ===")
        print("1. Add  2. View all  3. Search  4. Delete  5. Quit")
        choice = input("Choose: ").strip()

        if choice == "1":
            name = input("Name: ").strip()
            phone = input("Phone: ").strip()
            if not phone.isdigit():
                print("Phone must contain digits only.")
                continue
            email = input("Email (optional): ").strip()
            book.add(Contact(name, phone, email))
            book.save()
            print("Saved!")

        elif choice == "2":
            if not book.contacts:
                print("No contacts yet.")
            for c in sorted(book.contacts.values(), key=lambda c: c.name):
                print(c)

        elif choice == "3":
            found = book.search(input("Name: "))
            print(found if found else "Not found.")

        elif choice == "4":
            if book.delete(input("Name: ")):
                book.save()
                print("Deleted.")
            else:
                print("Not found.")

        elif choice == "5":
            print("Goodbye!")
            break


if __name__ == "__main__":
    main()
```

`if __name__ == "__main__":` runs `main()` only when you run this file directly, not when another file imports it.

## Testing checklist
- Add three contacts, quit, run the program again: are the contacts still there?
- Search using a different case (`ASHA`). Does it still find the contact?
- Try to delete a name that doesn't exist.
- Type letters for the phone number.

## Extra features (optional)
1. Edit an existing contact.
2. Search by part of a name (`"as"` finds `"Asha"`).
3. Export the contacts to a CSV file.

## 🎉 Course complete!
You started from zero. You can now write real Python programs with variables, decisions, loops, collections, functions, files, error handling and classes.

## What to learn next
- **Web development:** Flask or Django
- **Data science:** the *Data Science with Python* course on this platform
- **Automation:** scripts that rename files or read Excel sheets
- **Practice:** solve small daily problems on coding practice websites

> Take the final exam from the course page to earn your certificate.
