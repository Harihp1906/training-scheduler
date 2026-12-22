=== Classes and objects ===
Java is an **object-oriented** language. A **class** is a blueprint, and an **object** is an instance built from it.

```java
class Car {
    String brand;
    int speed;

    void accelerate() {
        speed += 10;
    }

    void show() {
        System.out.println(brand + " going " + speed + " km/h");
    }
}

public class Main {
    public static void main(String[] args) {
        Car c1 = new Car();
        c1.brand = "Tata";
        c1.accelerate();
        c1.accelerate();
        c1.show();

        Car c2 = new Car();
        c2.brand = "Maruti";
        c2.show();
    }
}
```

```output
Tata going 20 km/h
Maruti going 0 km/h
```

## Key terms
- **Fields** (attributes): the data an object holds, such as `brand` and `speed`.
- **Methods**: what an object can do, such as `accelerate()`.
- `new` creates an object in memory.
- Each object has its **own copy** of the fields.

## Default values
Fields you don't set get default values: `0` for numbers, `false` for booleans and `null` for objects.

## Practice
1. Create a `Book` class with a title, an author and pages, and a `describe()` method.
2. Create three book objects and call `describe()` on each.
3. Add a method `isLong()` that returns `true` when the book has more than 300 pages.

=== Constructors ===
A **constructor** runs when an object is created, and sets up its fields. It has the same name as the class and no return type.

```java
class Student {
    String name;
    String course;
    int completed;

    Student(String name, String course) {
        this.name = name;        // this.name is the field, name is the parameter
        this.course = course;
        this.completed = 0;
    }

    Student(String name) {       // overloaded constructor
        this(name, "Java");      // calls the other constructor
    }

    void introduce() {
        System.out.println(name + " studies " + course);
    }
}

Student s1 = new Student("Asha", "Python");
Student s2 = new Student("Ravi");
s1.introduce();
s2.introduce();
```

```output
Asha studies Python
Ravi studies Java
```

## The default constructor
If you write no constructor at all, Java adds an empty one for you. Once you write any constructor, that default disappears.

## toString()
`toString()` decides what printing an object shows:

```java
@Override
public String toString() {
    return "Student{" + name + ", " + course + "}";
}
```

## Practice
1. Give your `Book` class a constructor that takes all of its fields.
2. Add a second constructor with a default author of `"Unknown"`.
3. Override `toString()` and print a book with `System.out.println(book)`.

=== Encapsulation and access modifiers ===
**Encapsulation** means hiding an object's data, and only allowing access through methods that can check the changes.

```java
public class BankAccount {
    private String owner;
    private double balance;

    public BankAccount(String owner) {
        this.owner = owner;
    }

    public double getBalance() {
        return balance;
    }

    public void deposit(double amount) {
        if (amount <= 0) {
            System.out.println("Deposit must be positive");
            return;
        }
        balance += amount;
    }

    public boolean withdraw(double amount) {
        if (amount > balance) return false;
        balance -= amount;
        return true;
    }
}
```

Outside code **can't** write `account.balance = 1000000;`. It has to use `deposit()`, which checks the amount.

## Access modifiers
- `public`: visible everywhere
- `private`: only inside the same class
- `protected`: inside the same package, and in subclasses
- (no modifier): only inside the same package

## Getters and setters
```java
public String getOwner() { return owner; }
public void setOwner(String owner) {
    if (owner != null && !owner.isBlank()) this.owner = owner;
}
```

## Practice
1. Make every field of your `Book` class private, and add getters.
2. Add a `setPages()` that refuses negative numbers.
3. Write a `Student` class whose `marks` can only be set between 0 and 100.

=== static members and packages ===
## static
A `static` field or method belongs to the **class**, not to any one object.

```java
class Student {
    static int count = 0;       // shared by every student
    String name;

    Student(String name) {
        this.name = name;
        count++;
    }

    static void showCount() {
        System.out.println("Students: " + count);
    }
}

new Student("Asha");
new Student("Ravi");
Student.showCount();   // Students: 2
```

- `Math.sqrt()` and `Integer.parseInt()` are static methods.
- A static method can't use `this` or non-static fields directly.

## Packages
A **package** groups related classes into folders and avoids name clashes:

```java
package com.training.models;

public class Course { ... }
```

```java
import com.training.models.Course;
import java.util.*;   // import every class in the package
```

The folder structure must match the package: `com/training/models/Course.java`.

## Practice
1. Add a static counter to your `Book` class that counts the books created.
2. Create a `MathUtils` class with static methods `square` and `cube`.
3. Move your classes into a package called `com.yourname.library`.

=== Week 5 practice: bank account ===
This week's project uses classes, constructors, encapsulation and static members.

## The task
Build a small banking program with:
- a `BankAccount` class with a private balance, an account number and an owner
- an automatic account number from a static counter, starting at 1001
- `deposit`, `withdraw` and `transfer(to, amount)` methods
- a transaction history, stored as a `String` array of the last 10 entries

## A sample solution (the core)
```java
public class BankAccount {
    private static int nextNumber = 1001;

    private final int number;
    private final String owner;
    private double balance;
    private final String[] history = new String[10];
    private int historyCount = 0;

    public BankAccount(String owner) {
        this.owner = owner;
        this.number = nextNumber++;
    }

    private void log(String entry) {
        history[historyCount % history.length] = entry;
        historyCount++;
    }

    public void deposit(double amount) {
        if (amount <= 0) throw new IllegalArgumentException("Amount must be positive");
        balance += amount;
        log("Deposit " + amount);
    }

    public boolean withdraw(double amount) {
        if (amount <= 0 || amount > balance) return false;
        balance -= amount;
        log("Withdraw " + amount);
        return true;
    }

    public boolean transfer(BankAccount to, double amount) {
        if (!withdraw(amount)) return false;
        to.deposit(amount);
        log("Transfer " + amount + " to " + to.number);
        return true;
    }

    public void printStatement() {
        System.out.printf("Account %d (%s) balance: %.2f%n", number, owner, balance);
        for (String h : history) if (h != null) System.out.println("  " + h);
    }
}
```

```java
BankAccount a = new BankAccount("Asha");
BankAccount b = new BankAccount("Ravi");
a.deposit(5000);
a.transfer(b, 1200);
a.printStatement();
b.printStatement();
```

## Challenges
1. Add a minimum balance of 500 that `withdraw` must keep.
2. Add a menu using `Scanner`, so a user can choose actions.
3. Add a `SavingsAccount` next week, using inheritance.

## Week 5 checklist
- I can create classes, objects and constructors.
- I can protect data with `private` fields and getters.
- I understand `static` and packages.
