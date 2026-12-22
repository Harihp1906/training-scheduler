=== Inheritance ===
**Inheritance** lets a class reuse the fields and methods of another class, using `extends`.

```java
class Person {
    protected String name;

    Person(String name) {
        this.name = name;
    }

    void introduce() {
        System.out.println("Hi, I'm " + name);
    }
}

class Student extends Person {
    private String course;

    Student(String name, String course) {
        super(name);              // call the parent constructor
        this.course = course;
    }

    void study() {
        System.out.println(name + " is studying " + course);
    }
}

Student s = new Student("Asha", "Java");
s.introduce();   // inherited from Person
s.study();       // the child's own method
```

## Terms
- **Superclass** (parent): `Person`
- **Subclass** (child): `Student`
- A class can extend only **one** class. Java has no multiple inheritance of classes.
- Every class quietly extends `Object`.

## final
```java
final class Utility { }       // can't be extended
final void show() { }         // can't be overridden
```

## Practice
1. Create `Vehicle(brand, year)` and `Car extends Vehicle` with a `seats` field.
2. Create `Employee` and `Manager extends Employee` with a `teamSize` field.
3. Try extending two classes and read the compiler error.

=== Method overriding and super ===
A subclass can **override** a parent method to give it new behaviour.

```java
class Animal {
    void sound() {
        System.out.println("Some generic sound");
    }
}

class Dog extends Animal {
    @Override
    void sound() {
        System.out.println("Woof!");
    }
}

class Puppy extends Dog {
    @Override
    void sound() {
        super.sound();                 // run the parent's version first
        System.out.println("(a tiny woof)");
    }
}

new Puppy().sound();
```

```output
Woof!
(a tiny woof)
```

## Rules for overriding
- The name and parameters must be the same.
- The access can't be more restrictive than the parent's (a `public` method stays `public`).
- `@Override` asks the compiler to check that you really are overriding a method.

## Overriding compared with overloading
- **Overriding:** same signature, in a subclass. Decided when the program **runs**.
- **Overloading:** same name, different parameters. Decided when the program **compiles**.

## Practice
1. Override `toString()` in both `Vehicle` and `Car`, and call `super.toString()` from `Car`.
2. Create `Shape.area()` and override it in `Rectangle` and `Circle`.
3. Remove `@Override` and misspell the method name. What happens?

=== Polymorphism ===
**Polymorphism** ("many forms") means a variable of a parent type can refer to any subclass object, and the right overridden method runs automatically.

```java
class Animal { void sound() { System.out.println("..."); } }
class Dog extends Animal { void sound() { System.out.println("Woof"); } }
class Cat extends Animal { void sound() { System.out.println("Meow"); } }
class Cow extends Animal { void sound() { System.out.println("Moo"); } }

Animal[] farm = { new Dog(), new Cat(), new Cow() };
for (Animal a : farm) {
    a.sound();
}
```

```output
Woof
Meow
Moo
```

## Why it matters
The loop works for **any** animal, even classes written later, so you never need to change it.

## instanceof and casting
```java
Animal a = new Dog();
if (a instanceof Dog d) {   // pattern matching (Java 16+)
    System.out.println("It's a dog");
}
```

## Upcasting and downcasting
```java
Animal a = new Dog();   // upcasting: always safe
Dog d = (Dog) a;        // downcasting: check with instanceof first
```

## Practice
1. Create a `Payment` class, with subclasses `CardPayment` and `UpiPayment` that override `pay()`.
2. Store several payments in one array and process them in a loop.
3. Count how many objects in an `Animal[]` are cats, using `instanceof`.

=== Abstract classes ===
An **abstract class** can't be created directly. It's a partial blueprint for its subclasses to complete.

```java
abstract class Shape {
    String name;

    Shape(String name) { this.name = name; }

    abstract double area();          // no body: subclasses must write it

    void describe() {                // an ordinary method
        System.out.printf("%s area: %.2f%n", name, area());
    }
}

class Circle extends Shape {
    double r;
    Circle(double r) { super("Circle"); this.r = r; }
    double area() { return Math.PI * r * r; }
}

class Rectangle extends Shape {
    double w, h;
    Rectangle(double w, double h) { super("Rectangle"); this.w = w; this.h = h; }
    double area() { return w * h; }
}

Shape[] shapes = { new Circle(2), new Rectangle(3, 4) };
for (Shape s : shapes) s.describe();
```

```output
Circle area: 12.57
Rectangle area: 12.00
```

## Rules
- `new Shape("x")` is a compile error.
- An abstract class can have fields, constructors and normal methods.
- A subclass must implement every abstract method, or be abstract itself.

## Practice
1. Create an abstract `Employee` with `abstract double salary()`, and two subclasses.
2. Add a `Triangle` class to the shapes example.
3. Try to create an object of an abstract class and read the error.

=== Interfaces ===
An **interface** is a contract: the list of methods a class promises to provide.

```java
interface Payable {
    double pay();                       // abstract by default
}

interface Printable {
    void print();

    default void printTwice() {         // a default method with a body
        print();
        print();
    }
}

class Intern implements Payable, Printable {
    public double pay() { return 15000; }
    public void print() { System.out.println("Intern, pay " + pay()); }
}

Intern i = new Intern();
i.printTwice();
```

## Key points
- A class can implement **many** interfaces, but extend only one class.
- Interface methods are `public` and `abstract` unless they are marked `default` or `static`.
- Interface fields are automatically `public static final`, which makes them constants.

## Abstract class or interface?
- **Abstract class:** related classes that share code and state ("is a").
- **Interface:** a capability that unrelated classes can share ("can do"), such as `Comparable` or `Runnable`.

## Functional interfaces
An interface with exactly **one** abstract method can be used with lambdas (Week 9):

```java
interface Greeter { String greet(String name); }
Greeter g = n -> "Hello, " + n;
```

## Practice
1. Create a `Drawable` interface and implement it in `Circle` and `Square`.
2. Make one class implement two interfaces.
3. Add a `default` method to an interface and use it.

## Week 6 checklist
- I can use inheritance, `super` and overriding.
- I understand polymorphism.
- I know when to use an abstract class and when to use an interface.
