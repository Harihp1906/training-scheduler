=== while and do-while loops ===
Loops repeat a block of code.

## while
The condition is checked **before** each round:

```c
int n = 1;
while (n <= 5) {
    printf("%d ", n);
    n++;
}
```

```output
1 2 3 4 5
```

## Summing digits
```c
int num = 4721, sum = 0;
while (num > 0) {
    sum += num % 10;   // take the last digit
    num /= 10;         // remove the last digit
}
printf("Sum of digits = %d\n", sum);   // 14
```

## do-while
The condition is checked **after** each round, so the body always runs at least once. This is perfect for menus:

```c
int choice;
do {
    printf("1. Start  2. Help  0. Exit\nChoose: ");
    scanf("%d", &choice);
} while (choice != 0);
```

> Make sure the loop variable changes, or the loop runs forever. Press Ctrl + C to stop a stuck program.

## Practice
1. Print the numbers from 10 down to 1.
2. Reverse a number, so that 1234 becomes 4321.
3. Keep reading numbers until the user enters 0, then print their total.

=== for loops ===
A `for` loop keeps the start, the condition and the update together on one line:

```c
for (int i = 1; i <= 5; i++) {
    printf("%d x 7 = %d\n", i, i * 7);
}
```

## How it runs
1. `int i = 1` runs once, at the start.
2. `i <= 5` is checked before each round.
3. The body runs.
4. `i++` runs after each round.

## Counting down and stepping
```c
for (int i = 10; i >= 0; i -= 2) printf("%d ", i);
```

```output
10 8 6 4 2 0
```

## Factorial
```c
int n = 6;
long long fact = 1;
for (int i = 2; i <= n; i++) fact *= i;
printf("%d! = %lld\n", n, fact);   // 720
```

## Fibonacci
```c
int a = 0, b = 1;
for (int i = 0; i < 10; i++) {
    printf("%d ", a);
    int next = a + b;
    a = b;
    b = next;
}
```

```output
0 1 1 2 3 5 8 13 21 34
```

## Practice
1. Print the sum of all the even numbers from 1 to 100.
2. Print the multiplication table of any number the user enters.
3. Count how many digits a number has.

=== break and continue ===
## break
`break` stops a loop immediately:

```c
for (int i = 1; i <= 100; i++) {
    if (i * i > 200) {
        printf("First square above 200 is %d\n", i * i);
        break;
    }
}
```

## continue
`continue` skips the rest of this round:

```c
for (int i = 1; i <= 10; i++) {
    if (i % 3 == 0) continue;
    printf("%d ", i);
}
```

```output
1 2 4 5 7 8 10
```

## Input checking
```c
int marks;
while (1) {
    printf("Marks (0-100): ");
    scanf("%d", &marks);
    if (marks >= 0 && marks <= 100) break;
    printf("Invalid, try again.\n");
}
```

`while (1)` loops forever until a `break` happens.

## Practice
1. Read up to 10 numbers, but stop early if the user enters a negative number.
2. Print the numbers 1 to 50, skipping the multiples of 5.
3. Find the first number above 1000 that is divisible by both 7 and 13.

=== Nested loops and patterns ===
A loop inside another loop is called a **nested loop**. The inner loop runs completely for every round of the outer loop.

## A right triangle
```c
int n = 5;
for (int i = 1; i <= n; i++) {
    for (int j = 1; j <= i; j++) printf("* ");
    printf("\n");
}
```

```output
*
* *
* * *
* * * *
* * * * *
```

## A number pyramid
```c
for (int i = 1; i <= 4; i++) {
    for (int s = 1; s <= 4 - i; s++) printf(" ");
    for (int j = 1; j <= i; j++) printf("%d ", j);
    printf("\n");
}
```

```output
   1
  1 2
 1 2 3
1 2 3 4
```

## A multiplication grid
```c
for (int i = 1; i <= 5; i++) {
    for (int j = 1; j <= 5; j++) printf("%4d", i * j);
    printf("\n");
}
```

## Practice
1. Print an upside-down star triangle.
2. Print Floyd's triangle (1 / 2 3 / 4 5 6 …) with 5 rows.
3. Print a hollow square of stars, 6 x 6.

=== Week 3 practice: tables and prime numbers ===
This week's project uses loops, nested loops and `break`.

## Task 1: prime checker
A prime number is only divisible by 1 and by itself.

```c
#include <stdio.h>

int main(void) {
    int n, isPrime = 1;
    printf("Enter a number: ");
    scanf("%d", &n);

    if (n < 2) isPrime = 0;
    for (int d = 2; d * d <= n; d++) {
        if (n % d == 0) {
            isPrime = 0;
            break;
        }
    }
    printf("%d is %s\n", n, isPrime ? "prime" : "not prime");
    return 0;
}
```

`d * d <= n` is enough: if `n` has a divisor bigger than its square root, it also has a smaller one.

## Task 2: every prime from 2 to 100
Wrap the check in an outer loop:

```c
for (int n = 2; n <= 100; n++) {
    int prime = 1;
    for (int d = 2; d * d <= n; d++) {
        if (n % d == 0) { prime = 0; break; }
    }
    if (prime) printf("%d ", n);
}
```

## Task 3: a tables menu
Use a `do-while` menu. Option 1 prints a multiplication table, option 2 checks a prime number, and option 0 exits.

## Challenges
1. Print every **perfect number** below 10000. A perfect number equals the sum of its divisors, like 6 = 1 + 2 + 3.
2. Print the first 20 prime numbers.
3. Check whether a number is an Armstrong number, like 153 = 1³ + 5³ + 3³.

## Week 3 checklist
- I can write `while`, `do-while` and `for` loops.
- I can use `break` and `continue`.
- I can print patterns with nested loops.
