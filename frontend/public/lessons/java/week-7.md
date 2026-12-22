=== Enums ===
An **enum** is a type with a fixed set of named constants.

```java
enum Level { BEGINNER, INTERMEDIATE, ADVANCED }

Level lvl = Level.INTERMEDIATE;
System.out.println(lvl);             // INTERMEDIATE
System.out.println(lvl.ordinal());   // 1

for (Level l : Level.values()) {
    System.out.println(l);
}
```

## Enums with switch
```java
String advice = switch (lvl) {
    case BEGINNER -> "Start with the basics";
    case INTERMEDIATE -> "Build projects";
    case ADVANCED -> "Contribute to open source";
};
```

## Enums with fields and methods
```java
enum Planet {
    MERCURY(3.7), EARTH(9.8), JUPITER(24.8);

    private final double gravity;

    Planet(double gravity) { this.gravity = gravity; }

    double weight(double mass) { return mass * gravity; }
}

System.out.println(Planet.JUPITER.weight(60));
```

## Converting text to an enum
```java
Level l = Level.valueOf("ADVANCED");
```

## Practice
1. Create `enum Day` and print whether each day is a weekday or the weekend.
2. Create `enum Coffee { SMALL(120), MEDIUM(150), LARGE(180) }` with a price field.
3. Use `Level.valueOf` with input from the user. What happens when the input is invalid?

=== Exception handling ===
An **exception** is an error that happens while the program runs. If you don't handle it, the program stops.

```java
try {
    int[] nums = {1, 2, 3};
    System.out.println(nums[5]);
} catch (ArrayIndexOutOfBoundsException e) {
    System.out.println("Bad index: " + e.getMessage());
} finally {
    System.out.println("This always runs");
}
```

## Several catch blocks
```java
Scanner sc = new Scanner(System.in);
try {
    int a = Integer.parseInt(sc.nextLine());
    int b = Integer.parseInt(sc.nextLine());
    System.out.println(a / b);
} catch (NumberFormatException e) {
    System.out.println("Please enter whole numbers");
} catch (ArithmeticException e) {
    System.out.println("Cannot divide by zero");
}
```

## The two kinds of exception
- **Checked:** the compiler forces you to handle them or declare them with `throws`, for example `IOException`.
- **Unchecked:** they extend `RuntimeException`, for example `NullPointerException` and `IllegalArgumentException`.

```java
static void readFile() throws IOException {
    // ...
}
```

## try-with-resources
Resources inside the brackets close automatically:

```java
try (Scanner in = new Scanner(new File("data.txt"))) {
    while (in.hasNextLine()) System.out.println(in.nextLine());
} catch (FileNotFoundException e) {
    System.out.println("File not found");
}
```

## Practice
1. Make a calculator safe against bad input and dividing by zero.
2. Ask for an array index until the user gives a valid one.
3. Cause a `NullPointerException` on purpose and catch it.

=== Custom exceptions ===
You can create your own exception types, which makes your errors more meaningful.

```java
class InsufficientBalanceException extends Exception {
    public InsufficientBalanceException(String message) {
        super(message);
    }
}

class Account {
    private double balance = 1000;

    void withdraw(double amount) throws InsufficientBalanceException {
        if (amount > balance) {
            throw new InsufficientBalanceException(
                "Tried to withdraw " + amount + " but balance is " + balance);
        }
        balance -= amount;
    }
}

try {
    new Account().withdraw(5000);
} catch (InsufficientBalanceException e) {
    System.out.println("Error: " + e.getMessage());
}
```

```output
Error: Tried to withdraw 5000.0 but balance is 1000.0
```

## Checked or unchecked?
- Extend `Exception` when the caller **should** handle the error.
- Extend `RuntimeException` for programming mistakes, such as an invalid argument.

## Good habits
- Catch specific exceptions, not just `Exception`.
- Never leave a `catch` block empty. At least log the error.
- Throw exceptions early, with clear messages.

## Practice
1. Create `InvalidMarksException` and throw it when marks are outside 0–100.
2. Create an unchecked `InvalidAgeException`.
3. Update your Week 5 bank account to throw `InsufficientBalanceException`.

=== Wrapper classes and autoboxing ===
Every primitive type has a matching **wrapper class**, which is an object version of it:

- `int` → `Integer`
- `double` → `Double`
- `char` → `Character`
- `boolean` → `Boolean`
- `long`, `float`, `short`, `byte` → `Long`, `Float`, `Short`, `Byte`

## Why do we need them?
Collections such as `ArrayList` can only hold **objects**, not primitives.

## Autoboxing and unboxing
Java converts between the two automatically:

```java
Integer boxed = 42;        // autoboxing: int to Integer
int plain = boxed;         // unboxing: Integer to int

ArrayList<Integer> list = new ArrayList<>();
list.add(5);               // 5 is autoboxed
int first = list.get(0);   // unboxed
```

## Useful static methods
```java
int n = Integer.parseInt("123");
double d = Double.parseDouble("4.5");
String s = Integer.toString(99);
System.out.println(Integer.MAX_VALUE);    // 2147483647
System.out.println(Character.isDigit('7'));
System.out.println(Character.toUpperCase('a'));
```

## Watch out for null
```java
Integer maybe = null;
int x = maybe;   // NullPointerException!
```

> Compare wrapper objects with `.equals()`, not `==`.

## Practice
1. Read numbers as text and add them up using `Integer.parseInt`.
2. Count the digits and letters in a string using `Character` methods.
3. Print the largest and smallest values of `int` and `long`.

=== Date and time ===
The `java.time` package (Java 8+) is the modern way to work with dates and times.

```java
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;

LocalDate today = LocalDate.now();
LocalTime now = LocalTime.now();
LocalDateTime both = LocalDateTime.now();

System.out.println(today);   // 2026-12-22
```

## Creating dates and doing maths with them
```java
LocalDate exam = LocalDate.of(2027, 3, 15);
LocalDate nextWeek = today.plusWeeks(1);
long daysLeft = ChronoUnit.DAYS.between(today, exam);

System.out.println("Days to exam: " + daysLeft);
System.out.println(today.getDayOfWeek());
System.out.println(today.isLeapYear());
```

## Formatting and parsing
```java
DateTimeFormatter fmt = DateTimeFormatter.ofPattern("dd-MM-yyyy");
System.out.println(today.format(fmt));            // 22-12-2026
LocalDate d = LocalDate.parse("15-08-2027", fmt);
```

## Period and Duration
```java
Period age = Period.between(LocalDate.of(2004, 5, 10), today);
System.out.println(age.getYears() + " years");

Duration d2 = Duration.ofMinutes(135);
System.out.println(d2.toHours() + "h " + d2.toMinutesPart() + "m");
```

## Practice
1. Read a birth date and print the person's age in years, months and days.
2. Print the date 100 days from today, and its day of the week.
3. Print the dates of every Monday in the next month.

## Week 7 checklist
- I can create enums with fields.
- I can handle, throw and create exceptions.
- I understand wrapper classes and the `java.time` API.
