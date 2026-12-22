=== Functions ===
A **function** is a named block of code that does one job. Functions make programs shorter, easier to read and easier to test.

```c
#include <stdio.h>

void greet(void) {
    printf("Welcome to C!\n");
}

int main(void) {
    greet();
    greet();
    return 0;
}
```

## The parts of a function
```c
return_type name(parameters) {
    // body
}
```

- `void` means the function returns nothing.
- `main` is a function too. It's the one the operating system calls.

## Prototypes
If you define a function **after** `main`, declare its prototype **before** `main`:

```c
#include <stdio.h>

void line(void);   // prototype

int main(void) {
    line();
    printf("Report\n");
    line();
    return 0;
}

void line(void) {
    printf("--------------\n");
}
```

## Built-in functions you've already used
`printf`, `scanf`, `strlen`, `strcpy` and `sqrt` are all functions from the standard library.

## Practice
1. Write `void stars(void)` that prints 20 stars, and call it three times.
2. Move a function below `main` and add its prototype.
3. Write `void menu(void)` that prints the menu of your calculator.

=== Parameters and return values ===
## Parameters
```c
void printTable(int n) {
    for (int i = 1; i <= 10; i++)
        printf("%d x %d = %d\n", n, i, n * i);
}

printTable(7);
```

## Returning a value
```c
int square(int x) {
    return x * x;
}

float average(int a, int b, int c) {
    return (a + b + c) / 3.0f;
}

int main(void) {
    printf("%d\n", square(9));             // 81
    printf("%.2f\n", average(78, 92, 65)); // 78.33
    return 0;
}
```

## Pass by value
A C function gets a **copy** of each argument. Changing the copy doesn't change the original variable:

```c
void tryChange(int x) { x = 100; }

int a = 5;
tryChange(a);
printf("%d\n", a);   // still 5
```

You'll learn how to change the original variable with pointers in two days.

## Arrays as parameters
Arrays are passed as their address, so the function works on the original array:

```c
int sum(int arr[], int n) {
    int s = 0;
    for (int i = 0; i < n; i++) s += arr[i];
    return s;
}
```

## Practice
1. Write `int isEven(int n)` that returns 1 or 0.
2. Write `int maxOf(int arr[], int n)`.
3. Write `float celsiusToF(float c)` and use it in a loop from 0 to 100, in steps of 10.

=== Recursion ===
A **recursive** function is a function that calls itself. It needs:
1. a **base case**, which stops the recursion
2. a **recursive case**, which moves towards the base case

## Factorial
```c
long long factorial(int n) {
    if (n <= 1) return 1;            // base case
    return n * factorial(n - 1);     // recursive case
}
```

`factorial(4)` works out as `4 * factorial(3)`, which is `4 * 3 * factorial(2)`, which becomes `4 * 3 * 2 * 1` = **24**.

## Fibonacci
```c
int fib(int n) {
    if (n < 2) return n;
    return fib(n - 1) + fib(n - 2);
}
```

## Sum of digits
```c
int digitSum(int n) {
    if (n == 0) return 0;
    return n % 10 + digitSum(n / 10);
}
```

> Without a base case, a recursive function keeps calling itself until the program crashes with a **stack overflow**.

## Recursion or loops?
Anything you can do with recursion, you can also do with a loop. Recursion is neat for problems that are naturally self-similar, such as trees and divide-and-conquer.

## Practice
1. Write `power(base, exp)` recursively.
2. Print the numbers from n down to 1 recursively.
3. Count the digits of a number recursively.

=== Pointers explained ===
Every variable is stored at a **memory address**. A **pointer** is a variable that holds an address.

```c
#include <stdio.h>

int main(void) {
    int score = 50;
    int *p = &score;   // p stores the address of score

    printf("Value:   %d\n", score);
    printf("Address: %p\n", (void *)&score);
    printf("Via p:   %d\n", *p);   // dereference: the value at that address

    *p = 80;                       // change score through p
    printf("Now:     %d\n", score);
    return 0;
}
```

```output
Value:   50
Address: 0x7ffc1234abcd
Via p:   50
Now:     80
```

## Two symbols to remember
- `&x` means "the address of x".
- `*p` means "the value at the address in p".

## Changing variables inside a function
```c
void swap(int *a, int *b) {
    int t = *a;
    *a = *b;
    *b = t;
}

int x = 3, y = 7;
swap(&x, &y);
printf("%d %d\n", x, y);   // 7 3
```

This is why `scanf` needs `&`: it has to change your variable.

## NULL
```c
int *q = NULL;   // points to nothing
if (q != NULL) printf("%d", *q);
```

> Dereferencing `NULL`, or a pointer you never set, crashes the program.

## Practice
1. Print the address and the value of three different variables.
2. Write a `swap` function and test it.
3. Write `void minMax(int arr[], int n, int *min, int *max)` that sends back two results.

=== Pointers and arrays ===
The name of an array works like a pointer to its first element.

```c
int a[4] = {10, 20, 30, 40};
int *p = a;            // same as &a[0]

printf("%d\n", *p);       // 10
printf("%d\n", *(p + 1)); // 20
printf("%d\n", p[2]);     // 30: pointers can use [] too
```

## Pointer arithmetic
Adding 1 to a pointer moves it to the **next element**, not the next byte. For an `int`, that is usually 4 bytes further on.

```c
for (int *q = a; q < a + 4; q++) {
    printf("%d ", *q);
}
```

```output
10 20 30 40
```

## Strings with pointers
```c
char *msg = "Hello";
while (*msg != '\0') {
    putchar(*msg);
    msg++;
}
```

## Counting length with a pointer
```c
int myStrlen(const char *s) {
    const char *start = s;
    while (*s) s++;
    return s - start;
}
```

## Practice
1. Print an array in reverse using only a pointer, without `[ ]`.
2. Write `int sumArray(int *arr, int n)` using pointer arithmetic.
3. Write your own `myStrcpy(char *dest, const char *src)`.

## Week 5 checklist
- I can write functions with parameters and return values.
- I understand recursion and base cases.
- I can use `&` and `*`, and pass pointers to functions.
