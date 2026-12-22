=== What is C? ===
Welcome to C Programming Fundamentals! This course runs for **6 weeks**, at about **one hour a day, five days a week**. Type every example yourself and finish the practice tasks.

## About C
C is a general-purpose programming language created by Dennis Ritchie at Bell Labs in 1972. It is one of the oldest languages still in wide use, and it shaped many later languages, including C++, Java, C# and JavaScript.

## Where is C used?
- Operating systems: Linux, and parts of Windows and macOS
- Embedded devices: washing machines, cars and microcontrollers
- Databases and programming-language interpreters (Python itself is written in C)

## Why learn C?
- It is **fast**, and it gives you control over memory.
- It teaches you how computers really work underneath.
- After C, most other languages feel easy.

## What you will learn
- **Week 1:** setup, program structure, variables, input and output
- **Week 2:** operators and decisions
- **Week 3:** loops
- **Week 4:** arrays and strings
- **Week 5:** functions and pointers
- **Week 6:** structures, memory, files and a final project

## Practice
1. Name three devices around you that probably run C code.
2. Write one line on why a "fast" language matters for a device like a car's braking system.

=== Setting up GCC ===
To run C code you need a **compiler**. A compiler turns your source code (`.c`) into a program the computer can run. We'll use **GCC**.

## Install GCC
- **Windows:** install MSYS2 from msys2.org, then run `pacman -S mingw-w64-ucrt-x86_64-gcc` and add `C:\msys64\ucrt64\bin` to PATH.
- **macOS:** run `xcode-select --install` in the terminal.
- **Linux:** run `sudo apt install build-essential`.

Check that it works:

```bash
gcc --version
```

## Editor
Use VS Code with the **C/C++** extension from Microsoft.

## Compile and run
Write your code in `main.c`, then:

```bash
gcc main.c -o main
./main
```

On Windows, run `main.exe` (or `.\main` in PowerShell).

## Online compilers
If you can't install GCC yet, you can use an online C compiler in the browser for the first few lessons.

> Every time you change your code, you must compile it again before you run it.

## Practice
1. Install GCC and check `gcc --version`.
2. Create a folder called `c-course` for all your programs.
3. Compile any example program and run it.

=== Structure of a C program ===
Every C program follows the same basic shape:

```c
#include <stdio.h>

int main(void) {
    printf("Hello, World!\n");
    return 0;
}
```

```output
Hello, World!
```

## Line by line
- `#include <stdio.h>` loads the standard input/output library, which gives us `printf()`.
- `int main(void)` is where the program starts. Every program has exactly one `main`.
- `{ }` mark the start and end of a block of code.
- `printf()` prints text. `\n` starts a new line.
- `return 0;` tells the operating system that the program finished successfully.
- Every statement ends with a semicolon `;`.

## Comments
```c
// a single-line comment
/* a comment that can
   span several lines */
```

## Escape sequences
- `\n`: new line
- `\t`: tab
- `\"`: a double quote
- `\\`: a backslash

```c
printf("Name:\tAsha\nCourse:\t\"C\"\n");
```

```output
Name:	Asha
Course:	"C"
```

## Practice
1. Print your name, your city and your college on separate lines.
2. Print a small box made of `*` characters.
3. Remove a semicolon on purpose, compile, and read the error message.

=== Variables and data types ===
A **variable** stores a value. In C you must declare its **type** before you use it.

```c
#include <stdio.h>

int main(void) {
    int age = 21;
    float price = 99.5f;
    double pi = 3.14159265;
    char grade = 'A';

    printf("%d %.1f %.5lf %c\n", age, price, pi, grade);
    return 0;
}
```

```output
21 99.5 3.14159 A
```

## Basic types
- `int`: whole numbers, such as `-5` or `42`
- `float`: decimal numbers, about 6 digits of precision
- `double`: decimal numbers, about 15 digits of precision
- `char`: a single character in single quotes, such as `'A'`

## Sizes
```c
printf("int: %zu bytes\n", sizeof(int));
printf("double: %zu bytes\n", sizeof(double));
```

## Constants
```c
const float GST = 0.18f;
#define MAX_STUDENTS 60
```

A `const` value can never be changed after it is set.

## Naming rules
- Names start with a letter or `_`.
- Names can contain letters, digits and `_`.
- Names are case-sensitive, and keywords like `int` or `return` aren't allowed.

## Practice
1. Declare variables for your age, height in metres and the first letter of your name, then print them.
2. Print the size of `char`, `int`, `float` and `double`.
3. Create a constant for pi and print the area of a circle with radius 5.

=== printf, scanf and format specifiers ===
## Format specifiers
- `%d`: int
- `%f`: float (`%.2f` shows 2 decimals)
- `%lf`: double
- `%c`: char
- `%s`: string

## Reading input with scanf
`scanf` reads values that the user types. Put `&` before each variable name: it gives `scanf` the variable's address so it can store the value there.

```c
#include <stdio.h>

int main(void) {
    int age;
    float height;
    char initial;

    printf("Enter age: ");
    scanf("%d", &age);

    printf("Enter height (m): ");
    scanf("%f", &height);

    printf("Enter your initial: ");
    scanf(" %c", &initial);   // the space skips the leftover Enter key

    printf("Age %d, height %.2f m, initial %c\n", age, height, initial);
    return 0;
}
```

## Reading two numbers at once
```c
int a, b;
printf("Enter two numbers: ");
scanf("%d %d", &a, &b);
printf("Sum = %d\n", a + b);
```

## Lining up output
```c
printf("%-10s%5d\n", "Pen", 25);
printf("%-10s%5d\n", "Notebook", 60);
```

```output
Pen          25
Notebook     60
```

## Practice
1. Ask for the length and width of a rectangle, then print its area and perimeter.
2. Ask for a temperature in Celsius and print it in Fahrenheit.
3. Ask for a price and a quantity, then print the total with 2 decimals.

## Week 1 checklist
- I can compile and run a C program.
- I know the basic data types.
- I can print with `printf` and read with `scanf`.
