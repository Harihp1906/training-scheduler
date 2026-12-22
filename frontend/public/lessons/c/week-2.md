=== Arithmetic and assignment operators ===
## Arithmetic
```c
int a = 17, b = 5;
printf("%d\n", a + b);   // 22
printf("%d\n", a - b);   // 12
printf("%d\n", a * b);   // 85
printf("%d\n", a / b);   // 3  (integer division)
printf("%d\n", a % b);   // 2  (remainder)
```

> Dividing two `int` values throws away the decimal part. Write `17.0 / 5` or `(float)a / b` to get `3.4`.

## Type casting
```c
int total = 247;
int count = 3;
float avg = (float)total / count;
printf("%.2f\n", avg);   // 82.33
```

## Assignment shortcuts
```c
int x = 10;
x += 5;   // x = x + 5  -> 15
x -= 3;   // 12
x *= 2;   // 24
x /= 4;   // 6
x %= 4;   // 2
```

## Increment and decrement
```c
int n = 5;
n++;   // 6
n--;   // 5
int a2 = n++;   // a2 = 5, then n becomes 6
int b2 = ++n;   // n becomes 7, then b2 = 7
```

## Practice
1. Convert a number of seconds into hours, minutes and seconds.
2. Read three marks and print their average with 2 decimals.
3. Swap two numbers using a third variable.

=== Comparison and logical operators ===
Comparisons give a result of **1 (true)** or **0 (false)**.

## Comparison operators
```c
int x = 10;
printf("%d\n", x == 10);  // 1
printf("%d\n", x != 10);  // 0
printf("%d\n", x > 5);    // 1
printf("%d\n", x <= 9);   // 0
```

## Logical operators
- `&&` (and): true if both sides are true
- `||` (or): true if at least one side is true
- `!` (not): reverses the result

```c
int age = 20, hasId = 1;
printf("%d\n", age >= 18 && hasId);   // 1
printf("%d\n", age < 13 || age > 60); // 0
printf("%d\n", !hasId);               // 0
```

## True and false in C
In C, **any value that is not 0 counts as true**. Since C99 you can also use `bool` from `<stdbool.h>`:

```c
#include <stdbool.h>
bool passed = true;
```

## Practice
1. Read a number and print 1 if it is between 1 and 100, and 0 if it isn't.
2. Read an age and check whether the person is a teenager (13–19).
3. Predict the value of `!(5 > 3) || (2 == 2)`, then check it with a program.

=== if, else if and else ===
```c
#include <stdio.h>

int main(void) {
    int marks;
    printf("Enter marks: ");
    scanf("%d", &marks);

    if (marks >= 90) {
        printf("Grade A\n");
    } else if (marks >= 75) {
        printf("Grade B\n");
    } else if (marks >= 60) {
        printf("Grade C\n");
    } else {
        printf("Keep practising\n");
    }
    return 0;
}
```

## Even or odd
```c
if (n % 2 == 0)
    printf("Even\n");
else
    printf("Odd\n");
```

Braces `{ }` are optional for a single statement, but always using them avoids bugs.

## Nested if
```c
if (age >= 18) {
    if (hasTicket) printf("Enter\n");
    else printf("Buy a ticket\n");
}
```

## The ternary operator
```c
int max = (a > b) ? a : b;
```

## Practice
1. Read a number and print whether it is positive, negative or zero.
2. Read three numbers and print the largest.
3. Read a year and check whether it is a leap year.

=== switch and break ===
`switch` picks one of many code blocks based on a value.

```c
#include <stdio.h>

int main(void) {
    int day;
    printf("Day number (1-7): ");
    scanf("%d", &day);

    switch (day) {
        case 1: printf("Monday\n"); break;
        case 2: printf("Tuesday\n"); break;
        case 3: printf("Wednesday\n"); break;
        case 4: printf("Thursday\n"); break;
        case 5: printf("Friday\n"); break;
        case 6:
        case 7: printf("Weekend!\n"); break;
        default: printf("Invalid day\n");
    }
    return 0;
}
```

## Key points
- `break` leaves the `switch`. Without it, execution **falls through** into the next case.
- Cases 6 and 7 share one block. That's falling through used on purpose.
- `default` runs when no case matches.
- `switch` works with `int` and `char` values, but not with strings or floats.

## switch with char
```c
char op = '+';
switch (op) {
    case '+': printf("Add\n"); break;
    case '-': printf("Subtract\n"); break;
}
```

## Practice
1. Read a month number and print how many days it has.
2. Read a grade letter (A–F) and print a message for each.
3. Remove one `break` on purpose and watch the fall-through happen.

=== Week 2 practice: simple calculator ===
This week's project brings together input, operators, `if` and `switch`.

## The task
Write `calc.c`. It should:
1. Read two numbers and an operator (`+ - * / %`).
2. Print the result.
3. Refuse to divide by zero.
4. Print an error for an unknown operator.

## Sample run
```output
Enter expression (e.g. 8 * 3): 8 / 0
Error: division by zero
```

## A sample solution
```c
#include <stdio.h>

int main(void) {
    double a, b;
    char op;

    printf("Enter expression (e.g. 8 * 3): ");
    scanf("%lf %c %lf", &a, &op, &b);

    switch (op) {
        case '+': printf("= %.2lf\n", a + b); break;
        case '-': printf("= %.2lf\n", a - b); break;
        case '*': printf("= %.2lf\n", a * b); break;
        case '/':
            if (b == 0) printf("Error: division by zero\n");
            else printf("= %.2lf\n", a / b);
            break;
        case '%':
            if ((int)b == 0) printf("Error: division by zero\n");
            else printf("= %d\n", (int)a % (int)b);
            break;
        default:
            printf("Unknown operator '%c'\n", op);
    }
    return 0;
}
```

## Challenges
1. Add `^` for power, using `pow()` from `<math.h>`. Compile with `-lm` on Linux.
2. Print the expression back, for example `8.00 * 3.00 = 24.00`.
3. Ask "Again? (y/n)". You'll learn the loops to do this next week.

## Week 2 checklist
- I know the arithmetic, comparison and logical operators.
- I can write `if/else` chains and `switch` statements.
