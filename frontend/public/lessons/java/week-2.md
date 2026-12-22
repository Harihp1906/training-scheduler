=== Strings ===
A `String` is a sequence of characters, and strings are **objects** in Java.

```java
String first = "Asha";
String last = "Kumar";
String full = first + " " + last;

System.out.println(full);
System.out.println(full.length());     // 10
System.out.println(full.charAt(0));    // A
```

## Strings can't be changed
Every String method returns a **new** string:

```java
String s = "java";
s.toUpperCase();          // the result is thrown away
s = s.toUpperCase();      // now s is "JAVA"
```

## Comparing strings
```java
String a = "hello";
String b = new String("hello");
System.out.println(a == b);        // false: two different objects
System.out.println(a.equals(b));   // true: the same text
System.out.println("Hi".equalsIgnoreCase("hi")); // true
```

> Always compare strings with `.equals()`, never with `==`.

## Special characters
```java
System.out.println("She said \"Hi\"\nNew line\tTab");
```

## Text blocks (Java 15+)
```java
String card = """
    Name: Asha
    Course: Java
    """;
```

## Practice
1. Store your name and print its length and its first and last characters.
2. Compare two strings with `==` and with `.equals()`, and explain the difference.
3. Build a sentence from three variables using `+`.

=== String methods and StringBuilder ===
## Useful String methods
```java
String text = "  Learn Java Programming  ";

text.trim();                     // "Learn Java Programming"
text.toLowerCase();
text.contains("Java");           // true
text.indexOf("Java");            // 8
text.replace("Java", "Python");
text.trim().substring(6, 10);    // "Java"
text.trim().split(" ");          // ["Learn", "Java", "Programming"]
text.isBlank();                  // false
String.valueOf(42);              // "42"
```

## Looping through characters
```java
String word = "programming";
int vowels = 0;
for (char c : word.toCharArray()) {
    if ("aeiou".indexOf(c) >= 0) vowels++;
}
System.out.println(vowels);   // 3
```

## StringBuilder
Joining strings again and again in a loop is slow, because each join creates a new object. A `StringBuilder` can be changed in place:

```java
StringBuilder sb = new StringBuilder();
for (int i = 1; i <= 5; i++) {
    sb.append(i).append(" ");
}
sb.reverse();
System.out.println(sb.toString());
```

```output
 5 4 3 2 1
```

Other methods: `insert(index, text)`, `deleteCharAt(i)` and `setCharAt(i, c)`.

## Practice
1. Count the words in a sentence using `split`.
2. Reverse a string using `StringBuilder`.
3. Check whether a word is a palindrome.

=== The Math class ===
`Math` has ready-made mathematical methods, and you don't need to import it.

```java
System.out.println(Math.max(8, 3));       // 8
System.out.println(Math.min(8, 3));       // 3
System.out.println(Math.abs(-7));         // 7
System.out.println(Math.sqrt(64));        // 8.0
System.out.println(Math.pow(2, 10));      // 1024.0
System.out.println(Math.round(4.6));      // 5
System.out.println(Math.ceil(4.1));       // 5.0
System.out.println(Math.floor(4.9));      // 4.0
System.out.println(Math.PI);              // 3.141592653589793
```

## Random numbers
```java
int dice = (int) (Math.random() * 6) + 1;   // 1 to 6
System.out.println(dice);
```

`Math.random()` returns a number from 0.0 up to, but not including, 1.0.

## Rounding to 2 decimal places
```java
double value = 3.14159;
System.out.println(Math.round(value * 100) / 100.0);  // 3.14
System.out.printf("%.2f%n", value);                   // 3.14
```

## Practice
1. Calculate the area of a circle with radius 7.
2. Find the hypotenuse of a right triangle with sides 3 and 4.
3. Simulate 5 dice rolls and print the total.

=== Reading input with Scanner ===
`Scanner` reads input from the keyboard. Import it from `java.util`.

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);

        System.out.print("Your name: ");
        String name = sc.nextLine();

        System.out.print("Your age: ");
        int age = sc.nextInt();

        System.out.print("Your height (m): ");
        double height = sc.nextDouble();

        System.out.printf("%s is %d years old and %.2f m tall.%n", name, age, height);
        sc.close();
    }
}
```

## Scanner methods
- `nextLine()`: a whole line of text
- `next()`: one word
- `nextInt()`, `nextDouble()`, `nextBoolean()`

## The leftover newline
After `nextInt()`, the Enter key stays in the input. Call `sc.nextLine()` once to clear it before reading the next line of text:

```java
int age = sc.nextInt();
sc.nextLine();               // clear the leftover newline
String city = sc.nextLine();
```

## Practice
1. Read two numbers and print their sum, difference, product and quotient.
2. Read a full name with `nextLine()` and print the initials.
3. Read a temperature in Celsius and print it in Fahrenheit.

=== Week 2 practice: BMI calculator ===
This week's project brings together Scanner, Math, strings and printf.

## The task
Write `BmiCalculator.java`. It should:
1. Read the user's name, weight in kg and height in cm.
2. Calculate the BMI: weight / (height in m)².
3. Print the BMI with 1 decimal place.
4. Print a short report in a box.

## Sample run
```output
Name: Ravi
Weight (kg): 68
Height (cm): 172
+------------------------+
| Ravi                   |
| BMI: 23.0              |
+------------------------+
```

## A sample solution
```java
import java.util.Scanner;

public class BmiCalculator {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);

        System.out.print("Name: ");
        String name = sc.nextLine().trim();

        System.out.print("Weight (kg): ");
        double weight = sc.nextDouble();

        System.out.print("Height (cm): ");
        double heightM = sc.nextDouble() / 100;

        double bmi = weight / Math.pow(heightM, 2);

        String border = "+" + "-".repeat(24) + "+";
        System.out.println(border);
        System.out.printf("| %-22s |%n", name);
        System.out.printf("| %-22s |%n", String.format("BMI: %.1f", bmi));
        System.out.println(border);
        sc.close();
    }
}
```

## Challenges
1. Show the BMI category. You'll learn `if/else` next week, so come back to this one.
2. Print the healthy weight range for the user's height (BMI 18.5 to 24.9).
3. Print the name in uppercase in the report.

## Week 2 checklist
- I can use String methods and `StringBuilder`.
- I can use the `Math` class.
- I can read input with `Scanner`.
