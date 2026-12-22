=== Classes and objects ===
A **class** bundles data and the functions that work on that data. An **object** is an instance of a class.

```cpp
#include <iostream>
#include <string>
using namespace std;

class Car {
public:
    string brand;
    int speed = 0;

    void accelerate() { speed += 10; }
    void show() const { cout << brand << " at " << speed << " km/h\n"; }
};

int main() {
    Car a;
    a.brand = "Tata";
    a.accelerate();
    a.accelerate();
    a.show();

    Car b;
    b.brand = "Mahindra";
    b.show();
}
```

```output
Tata at 20 km/h
Mahindra at 0 km/h
```

## Terms
- **Data members**: the variables inside a class (`brand`, `speed`).
- **Member functions**: the functions inside a class (`accelerate`).
- **`const` member functions** promise not to change the object.
- `struct` is the same as `class`, except that its members are public by default.

## Defining member functions outside the class
```cpp
class Circle {
public:
    double r;
    double area() const;
};

double Circle::area() const { return 3.14159 * r * r; }
```

## Practice
1. Create a `Book` class with a title, an author and pages, and a `show()` function.
2. Create an array of 3 books and print them.
3. Move `show()` outside the class using `Book::show`.

=== Constructors and destructors ===
A **constructor** runs when an object is created. A **destructor** runs when the object is destroyed.

```cpp
class Student {
    string name;
    int age;

public:
    Student() : name("Unknown"), age(0) {}                 // default constructor
    Student(string n, int a) : name(n), age(a) {           // parameterised constructor
        cout << "Created " << name << "\n";
    }
    ~Student() {                                          // destructor
        cout << "Destroyed " << name << "\n";
    }
    void show() const { cout << name << ", " << age << "\n"; }
};

int main() {
    Student s1("Asha", 21);
    Student s2;
    s1.show();
    s2.show();
}   // the destructors run here, in reverse order
```

```output
Created Asha
Asha, 21
Unknown, 0
Destroyed Unknown
Destroyed Asha
```

## Member initializer list
`: name(n), age(a)` sets the members **before** the constructor body runs. It is the preferred style.

## Copy constructor
```cpp
Student(const Student &other) : name(other.name), age(other.age) {}
Student s3 = s1;   // calls the copy constructor
```

## Practice
1. Give `Book` a default constructor and a parameterised one.
2. Add a destructor that prints a message, and watch when it runs.
3. Create an object inside a `{ }` block and see the destructor run at the end of the block.

=== Encapsulation ===
**Encapsulation** keeps data `private`, and allows changes only through `public` member functions that check them.

```cpp
class BankAccount {
private:
    string owner;
    double balance = 0;

public:
    BankAccount(string o) : owner(o) {}

    double getBalance() const { return balance; }

    bool deposit(double amount) {
        if (amount <= 0) return false;
        balance += amount;
        return true;
    }

    bool withdraw(double amount) {
        if (amount <= 0 || amount > balance) return false;
        balance -= amount;
        return true;
    }
};

BankAccount acc("Asha");
acc.deposit(5000);
acc.withdraw(1200);
cout << acc.getBalance() << "\n";   // 3800
// acc.balance = 1e9;   // error: balance is private
```

## Access specifiers
- `public`: available everywhere
- `private`: only inside the class (the default for `class`)
- `protected`: inside the class and in derived classes (Week 6)

## Getters and setters
```cpp
void setAge(int a) { if (a >= 0 && a < 130) age = a; }
int getAge() const { return age; }
```

## Friend functions (for reference)
A `friend` function can reach private members. Use it sparingly, for example for `operator<<`.

## Practice
1. Make every field of `Book` private and add getters.
2. Add `setPages()` and make it reject negative values.
3. Write a `Temperature` class that stores Celsius and offers `getFahrenheit()`.

=== static and const members ===
## static data members
A `static` member is shared by **all** objects of the class:

```cpp
class Student {
    string name;
public:
    static int count;
    Student(string n) : name(n) { count++; }
};

int Student::count = 0;   // defined once, outside the class

int main() {
    Student a("Asha"), b("Ravi");
    cout << Student::count << "\n";   // 2
}
```

## static member functions
```cpp
class MathUtil {
public:
    static int square(int x) { return x * x; }
};

cout << MathUtil::square(7) << "\n";
```

A static function has no `this`, so it can't use non-static members.

## const objects and members
```cpp
class Circle {
    const double PI = 3.14159;   // const member: set once
    double r;
public:
    Circle(double r) : r(r) {}
    double area() const { return PI * r * r; }   // const function
};

const Circle c(2);
cout << c.area();   // OK: a const object can only call const functions
```

## The this pointer
Inside a member function, `this` points to the current object:

```cpp
Student(string name) { this->name = name; }
```

## Practice
1. Count how many `Book` objects have been created, using a static member.
2. Write a `Config` class with only static functions.
3. Mark every function that doesn't change the object as `const`.

=== Week 5 practice: bank account class ===
This week's project uses classes, constructors, encapsulation and static members.

## The task
Create a `BankAccount` class with:
- an automatic account number, using a static counter that starts at 1001
- an owner, and a private balance
- `deposit`, `withdraw` (keeping a minimum balance of 500) and `transferTo`
- a `printStatement()` function

Then test it with a small menu.

## A sample solution
```cpp
#include <iostream>
#include <string>
#include <iomanip>
using namespace std;

class BankAccount {
    static int nextNumber;
    const int number;
    string owner;
    double balance;

public:
    static constexpr double MIN_BALANCE = 500;

    BankAccount(string o, double opening)
        : number(nextNumber++), owner(o), balance(opening) {}

    bool deposit(double amt) {
        if (amt <= 0) return false;
        balance += amt;
        return true;
    }

    bool withdraw(double amt) {
        if (amt <= 0 || balance - amt < MIN_BALANCE) return false;
        balance -= amt;
        return true;
    }

    bool transferTo(BankAccount &other, double amt) {
        if (!withdraw(amt)) return false;
        other.deposit(amt);
        return true;
    }

    void printStatement() const {
        cout << fixed << setprecision(2)
             << "Account " << number << " | " << owner << " | Balance: " << balance << "\n";
    }
};

int BankAccount::nextNumber = 1001;

int main() {
    BankAccount a("Asha", 5000), b("Ravi", 1000);
    a.deposit(2000);
    if (!a.withdraw(6800)) cout << "Withdrawal refused (minimum balance)\n";
    a.transferTo(b, 1500);
    a.printStatement();
    b.printStatement();
}
```

```output
Withdrawal refused (minimum balance)
Account 1001 | Asha | Balance: 5500.00
Account 1002 | Ravi | Balance: 2500.00
```

## Challenges
1. Keep the last 5 transactions in an array, and print them in the statement.
2. Add a menu with `switch` so users can choose actions.
3. Add a static function `totalAccounts()`.

## Week 5 checklist
- I can write classes with constructors and destructors.
- I can protect data with `private` and `const`.
- I can use static members.
