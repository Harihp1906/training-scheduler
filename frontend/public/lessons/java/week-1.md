=== Introduction to Java ===
Welcome to Java Programming! This course runs for **10 weeks**, at about **one hour a day, five days a week**. Read each lesson, type the examples and finish the practice tasks.

## What is Java?
Java is a popular, object-oriented programming language released by Sun Microsystems in 1995. Oracle owns it today. Its motto is **"write once, run anywhere"**: compiled Java code runs on any device that has a Java Virtual Machine.

## Where is Java used?
- Android apps
- Banking and enterprise systems
- Web backends, with Spring Boot
- Big data tools, such as Hadoop and Kafka

## Why learn Java?
- It's in huge demand in companies.
- It's strongly typed, so the compiler catches many mistakes early.
- It teaches object-oriented programming properly.

## Course roadmap
- **Weeks 1–4:** syntax, strings, control flow, arrays and methods
- **Weeks 5–7:** object-oriented programming, exceptions and enums
- **Weeks 8–9:** collections, generics, lambdas, streams, files and threads
- **Week 10:** a final project, a library system

## Practice
1. Name two apps you use that are probably built with Java.
2. In your own words, write what "write once, run anywhere" means.

=== JDK, JVM and JRE ===
## The three parts
- **JVM (Java Virtual Machine):** runs compiled Java *bytecode* (`.class` files).
- **JRE (Java Runtime Environment):** the JVM plus the standard libraries. You need it to *run* Java.
- **JDK (Java Development Kit):** the JRE plus tools such as the compiler `javac`. You need it to *write* Java.

```text
Main.java  --javac-->  Main.class (bytecode)  --java (JVM)-->  runs on any OS
```

## Install the JDK
1. Download a JDK, version 17 or 21, for example Eclipse Temurin from adoptium.net.
2. Install it, then check:

```bash
java -version
javac -version
```

## Choose an editor
- **IntelliJ IDEA Community**: the most popular Java IDE
- **VS Code** with the "Extension Pack for Java"

## Practice
1. Install the JDK and check both commands.
2. Install IntelliJ IDEA or VS Code with the Java extensions.
3. Write one line each on what the JVM, the JRE and the JDK do.

=== Your first Java program ===
Create `Main.java`:

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
        System.out.println("I am learning Java.");
    }
}
```

Compile and run it:

```bash
javac Main.java
java Main
```

```output
Hello, World!
I am learning Java.
```

## Line by line
- `public class Main`: every program lives inside a class. The file name must match: `Main.java`.
- `public static void main(String[] args)`: the starting point of the program.
- `System.out.println()`: prints a line. `print()` prints without a new line.
- Statements end with `;`, and blocks are wrapped in `{ }`.

## Comments
```java
// single line
/* several
   lines */
```

## printf
```java
System.out.printf("Name: %s, Age: %d%n", "Asha", 21);
```

## Practice
1. Print your name, your course and your city on three lines.
2. Use `print` twice and `println` once, and see how the output differs.
3. Rename the class without renaming the file, and read the compiler error.

=== Variables and data types ===
Java is **statically typed**: every variable has a type, and the type can't change.

```java
int age = 21;
double price = 99.5;
char grade = 'A';
boolean isStudent = true;
String name = "Asha";

System.out.println(name + " is " + age + " years old.");
```

## The 8 primitive types
- `byte` (8-bit), `short` (16-bit), `int` (32-bit), `long` (64-bit): whole numbers
- `float` (32-bit), `double` (64-bit): decimal numbers
- `char`: a single character
- `boolean`: `true` or `false`

```java
long population = 1_400_000_000L;  // L marks a long; _ makes big numbers easier to read
float rate = 4.5f;                 // f marks a float
```

## String
`String` is a **class**, not a primitive. That's why it starts with a capital letter.

## Constants and var
```java
final double PI = 3.14159;   // can't be changed
var city = "Chennai";        // the compiler works out the type: String
```

## Naming convention
- Variables and methods use **camelCase**: `totalMarks`
- Classes use **PascalCase**: `StudentRecord`
- Constants use **UPPER_CASE**: `MAX_SIZE`

## Practice
1. Declare one variable of each primitive type and print them.
2. Create a `final` constant for GST (0.18) and calculate the tax on 1500.
3. Store your full name in a `String` and print it with a greeting.

=== Type casting and operators ===
## Type casting
**Widening** (automatic) goes from a smaller type to a bigger one:

```java
int marks = 85;
double d = marks;   // 85.0
```

**Narrowing** (manual) goes from a bigger type to a smaller one, and may lose data:

```java
double price = 99.99;
int rounded = (int) price;   // 99
```

## Arithmetic operators
```java
int a = 17, b = 5;
System.out.println(a + b);  // 22
System.out.println(a / b);  // 3 (integer division)
System.out.println(a % b);  // 2
System.out.println((double) a / b);  // 3.4
```

## Assignment and increment
```java
int x = 10;
x += 5;   // 15
x++;      // 16
```

## Comparison and logical operators
```java
System.out.println(5 > 3 && 2 > 4);  // false
System.out.println(5 > 3 || 2 > 4);  // true
System.out.println(!(5 > 3));        // false
```

## String concatenation
```java
System.out.println("Total: " + 5 + 3);    // Total: 53
System.out.println("Total: " + (5 + 3));  // Total: 8
```

## Practice
1. Convert 250 minutes into hours and minutes.
2. Cast `9.75` to an `int` and explain the result.
3. Calculate the average of three `int` marks as a `double`.

## Week 1 checklist
- I can compile and run Java code.
- I know the primitive types and `String`.
- I can cast between types and use the operators.
