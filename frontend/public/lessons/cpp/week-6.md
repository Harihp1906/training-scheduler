=== Inheritance ===
**Inheritance** lets a class (the derived class) reuse and extend another class (the base class).

```cpp
class Person {
protected:
    string name;
public:
    Person(string n) : name(n) {}
    void greet() const { cout << "Hello, I'm " << name << "\n"; }
};

class Teacher : public Person {
    string subject;
public:
    Teacher(string n, string s) : Person(n), subject(s) {}
    void teach() const { cout << name << " teaches " << subject << "\n"; }
};

int main() {
    Teacher t("Ravi", "C++");
    t.greet();   // inherited
    t.teach();   // its own
}
```

## The order of construction
The base class constructor runs **first**, then the derived one. Destructors run in the **reverse** order.

## Why use protected?
`protected` members can be used by derived classes, but not by outside code.

## Practice
1. Create `Vehicle(brand)` and `Car : public Vehicle` with a `seats` member.
2. Add print statements to the constructors and destructors to see the order they run in.
3. Create `Employee` and `Manager` classes, where a manager also has a `teamSize`.

=== Access levels and multiple inheritance ===
## Inheritance modes
- `class B : public A`: A's public members stay public in B. This is the usual choice.
- `class B : protected A`: A's public members become protected in B.
- `class B : private A`: A's public members become private in B.

## Multiple inheritance
A C++ class can inherit from **more than one** base class:

```cpp
class Printable {
public:
    void print() const { cout << "Printing...\n"; }
};

class Scannable {
public:
    void scan() const { cout << "Scanning...\n"; }
};

class Printer : public Printable, public Scannable {};

Printer p;
p.print();
p.scan();
```

## The diamond problem
When two parents share a grandparent, you get two copies of the grandparent. `virtual` inheritance fixes this:

```cpp
class Device {};
class Phone : virtual public Device {};
class Camera : virtual public Device {};
class SmartPhone : public Phone, public Camera {};   // just one Device
```

> Keep multiple inheritance simple. It's usually used to add small "ability" classes, like `Printable`.

## Practice
1. Create `Flyer` and `Swimmer` classes and a `Duck` that inherits from both.
2. Try `private` inheritance and see which members you can no longer reach.
3. Build the diamond example with and without `virtual`, and print the size of the object each time.

=== Virtual functions ===
**Virtual functions** let C++ choose, while the program runs, which version of a function to call. This is called **runtime polymorphism**.

```cpp
class Animal {
public:
    virtual void speak() const { cout << "...\n"; }
    virtual ~Animal() = default;   // always give a polymorphic base a virtual destructor
};

class Dog : public Animal {
public:
    void speak() const override { cout << "Woof\n"; }
};

class Cat : public Animal {
public:
    void speak() const override { cout << "Meow\n"; }
};

int main() {
    Animal *zoo[] = { new Dog(), new Cat() };
    for (Animal *a : zoo) {
        a->speak();
        delete a;
    }
}
```

```output
Woof
Meow
```

## Without virtual
Without `virtual`, `a->speak()` would call `Animal::speak()` for every animal, because C++ would only look at the pointer's type.

## override and final
- `override` asks the compiler to check that you really are overriding a function.
- `final` stops any further overriding.

## Practice
1. Create a `Shape` with a virtual `area()`, and the classes `Circle` and `Square`.
2. Store different shapes in an array of pointers and print their areas.
3. Remove `virtual` and watch the output change.

=== Abstract classes ===
A **pure virtual** function has no body (`= 0`). A class with at least one pure virtual function is **abstract**, so you can't create objects from it.

```cpp
class Shape {
public:
    virtual double area() const = 0;        // pure virtual
    virtual string name() const = 0;
    void describe() const {
        cout << name() << " area: " << area() << "\n";
    }
    virtual ~Shape() = default;
};

class Circle : public Shape {
    double r;
public:
    Circle(double r) : r(r) {}
    double area() const override { return 3.14159 * r * r; }
    string name() const override { return "Circle"; }
};

class Rectangle : public Shape {
    double w, h;
public:
    Rectangle(double w, double h) : w(w), h(h) {}
    double area() const override { return w * h; }
    string name() const override { return "Rectangle"; }
};

int main() {
    // Shape s;   // error: Shape is abstract
    Circle c(2);
    Rectangle r(3, 4);
    Shape *shapes[] = { &c, &r };
    for (Shape *s : shapes) s->describe();
}
```

## Interfaces in C++
C++ has no `interface` keyword. A class with **only** pure virtual functions plays the same role.

## Practice
1. Create an abstract `Employee` with a pure virtual `salary()`, and two concrete classes.
2. Add a `Triangle` class to the shapes example.
3. Write an "interface" `Drawable` with `draw() = 0`, and implement it.

=== Operator overloading ===
You can define what operators mean for your own classes.

```cpp
class Vec2 {
public:
    double x, y;
    Vec2(double x = 0, double y = 0) : x(x), y(y) {}

    Vec2 operator+(const Vec2 &o) const { return Vec2(x + o.x, y + o.y); }
    Vec2 operator*(double k) const { return Vec2(x * k, y * k); }
    bool operator==(const Vec2 &o) const { return x == o.x && y == o.y; }
    Vec2 &operator+=(const Vec2 &o) { x += o.x; y += o.y; return *this; }
};

ostream &operator<<(ostream &out, const Vec2 &v) {
    return out << "(" << v.x << ", " << v.y << ")";
}

int main() {
    Vec2 a(1, 2), b(3, 4);
    cout << a + b << "\n";     // (4, 6)
    cout << a * 3 << "\n";     // (3, 6)
    a += b;
    cout << a << "\n";         // (4, 6)
    cout << boolalpha << (a == Vec2(4, 6)) << "\n";
}
```

## Operators you can overload
`+ - * / % == != < > <= >= += -= [] () << >> ++ --` and many more.

## Guidelines
- Overload an operator only when its meaning is obvious.
- `operator<<` is written outside the class, as a free function or a friend.
- Return `*this` by reference from `+=`-style operators.

## Practice
1. Create a `Fraction` class with `+`, `*` and `<<`.
2. Overload `<` for `Student`, comparing marks, and sort an array of students.
3. Overload `[]` for a simple `IntArray` class.

## Week 6 checklist
- I can use inheritance and access levels.
- I understand virtual functions and abstract classes.
- I can overload operators.
