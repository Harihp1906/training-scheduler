=== if, else and the ternary operator ===
```java
int marks = 72;

if (marks >= 90) {
    System.out.println("Grade A");
} else if (marks >= 75) {
    System.out.println("Grade B");
} else if (marks >= 60) {
    System.out.println("Grade C");
} else {
    System.out.println("Keep practising");
}
```

## Combining conditions
```java
int age = 20;
boolean hasId = true;
if (age >= 18 && hasId) {
    System.out.println("Entry allowed");
}
```

## The ternary operator
A short `if/else` that produces a value:

```java
String result = marks >= 40 ? "Pass" : "Fail";
```

## Back to the BMI calculator
```java
String category;
if (bmi < 18.5) category = "Underweight";
else if (bmi < 25) category = "Normal";
else if (bmi < 30) category = "Overweight";
else category = "Obese";
```

## Practice
1. Read a number and say whether it is positive, negative or zero.
2. Read three numbers and print the largest.
3. Add the BMI category to last week's project.

=== switch ===
## The classic switch
```java
int day = 3;
switch (day) {
    case 1:
        System.out.println("Monday");
        break;
    case 2:
        System.out.println("Tuesday");
        break;
    case 3:
        System.out.println("Wednesday");
        break;
    default:
        System.out.println("Another day");
}
```

Without `break`, the code falls through into the next case.

## The switch expression (Java 14+)
The newer form is shorter and safer, with no `break` needed:

```java
String type = switch (day) {
    case 1, 2, 3, 4, 5 -> "Weekday";
    case 6, 7 -> "Weekend";
    default -> "Invalid";
};
System.out.println(type);
```

## Switching on strings
```java
String cmd = "start";
switch (cmd) {
    case "start" -> System.out.println("Starting...");
    case "stop" -> System.out.println("Stopping...");
    default -> System.out.println("Unknown command");
}
```

## Practice
1. Read a month number and print how many days it has.
2. Build a calculator that switches on the operator character.
3. Rewrite a classic switch as a switch expression.

=== while and do-while loops ===
## while
```java
int count = 1;
while (count <= 5) {
    System.out.println("Count: " + count);
    count++;
}
```

## Reversing a number
```java
int n = 12345, rev = 0;
while (n > 0) {
    rev = rev * 10 + n % 10;
    n /= 10;
}
System.out.println(rev);   // 54321
```

## do-while
The body always runs at least once:

```java
Scanner sc = new Scanner(System.in);
int choice;
do {
    System.out.println("1. Play  2. Scores  0. Exit");
    choice = sc.nextInt();
} while (choice != 0);
```

## Practice
1. Print the numbers from 10 down to 1 with a while loop.
2. Keep reading numbers until the user enters 0, then print the total.
3. Count how many digits are in a number.

=== for and for-each loops ===
## for
```java
for (int i = 1; i <= 10; i++) {
    System.out.println("7 x " + i + " = " + (7 * i));
}
```

## Nested for
```java
for (int i = 1; i <= 4; i++) {
    for (int j = 1; j <= i; j++) {
        System.out.print("* ");
    }
    System.out.println();
}
```

```output
*
* *
* * *
* * * *
```

## for-each
This is the easiest way to go through every item of an array or a collection:

```java
String[] courses = {"Java", "Python", "SQL"};
for (String c : courses) {
    System.out.println(c);
}
```

## Practice
1. Print the sum of all the numbers from 1 to 100 that are divisible by 3 or 5.
2. Print a number pyramid 5 rows high.
3. Use for-each to find the longest word in an array of words.

=== break, continue and practice ===
## break and continue
```java
for (int i = 1; i <= 20; i++) {
    if (i % 4 == 0) continue;   // skip multiples of 4
    if (i > 15) break;          // stop after 15
    System.out.print(i + " ");
}
```

```output
1 2 3 5 6 7 9 10 11 13 14 15
```

## Labelled break
A label lets `break` leave an outer loop too:

```java
outer:
for (int i = 1; i <= 3; i++) {
    for (int j = 1; j <= 3; j++) {
        if (i * j == 4) break outer;
        System.out.println(i + " x " + j);
    }
}
```

## Weekly project: number guessing game
```java
import java.util.Random;
import java.util.Scanner;

public class GuessGame {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int secret = new Random().nextInt(100) + 1;
        int tries = 0;

        while (true) {
            System.out.print("Guess (1-100): ");
            int guess = sc.nextInt();
            tries++;
            if (guess < secret) System.out.println("Too low");
            else if (guess > secret) System.out.println("Too high");
            else {
                System.out.println("Correct in " + tries + " tries!");
                break;
            }
        }
    }
}
```

## Challenges
1. Limit the player to 7 tries.
2. Print every prime number from 2 to 100.
3. Add a "play again?" loop.

## Week 3 checklist
- I can use `if/else`, switch expressions and the ternary operator.
- I can write `while`, `do-while`, `for` and `for-each` loops.
