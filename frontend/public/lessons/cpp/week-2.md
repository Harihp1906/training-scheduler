=== if and else ===
```cpp
int marks;
cout << "Marks: ";
cin >> marks;

if (marks >= 90) {
    cout << "Grade A\n";
} else if (marks >= 75) {
    cout << "Grade B\n";
} else if (marks >= 60) {
    cout << "Grade C\n";
} else {
    cout << "Keep practising\n";
}
```

## Combining conditions
```cpp
if (age >= 18 && hasId) cout << "Entry allowed\n";
if (day == "Sat" || day == "Sun") cout << "Weekend\n";
```

## The ternary operator
```cpp
string result = (marks >= 40) ? "Pass" : "Fail";
```

## if with an initializer (C++17)
```cpp
if (int r = marks % 2; r == 0) cout << "Even marks\n";
```

## Practice
1. Read a number and say whether it is positive, negative or zero.
2. Read three numbers and print the largest.
3. Read a year and check whether it is a leap year.

=== switch ===
```cpp
int choice;
cout << "1. Tea  2. Coffee  3. Juice\nChoose: ";
cin >> choice;

switch (choice) {
    case 1: cout << "Tea - Rs 15\n"; break;
    case 2: cout << "Coffee - Rs 20\n"; break;
    case 3: cout << "Juice - Rs 30\n"; break;
    default: cout << "Invalid choice\n";
}
```

## Key points
- `break` stops execution from falling through into the next case.
- Several cases can share one block of code:

```cpp
char c = 'e';
switch (tolower(c)) {
    case 'a': case 'e': case 'i': case 'o': case 'u':
        cout << "Vowel\n"; break;
    default:
        cout << "Consonant\n";
}
```

- `switch` works with whole numbers, `char` and enums, but **not** with `string`.

## Practice
1. Read a month number and print its name.
2. Build a calculator that switches on `+ - * /`.
3. Read a grade letter and print a message.

=== while and do-while loops ===
## while
```cpp
int n = 1;
while (n <= 5) {
    cout << n << " ";
    n++;
}
```

## Summing digits
```cpp
int num = 9875, sum = 0;
while (num > 0) {
    sum += num % 10;
    num /= 10;
}
cout << sum << "\n";   // 29
```

## do-while
The body always runs at least once:

```cpp
int choice;
do {
    cout << "1. Play  2. Rules  0. Quit: ";
    cin >> choice;
} while (choice != 0);
```

## Checking input
```cpp
int age;
while (!(cin >> age) || age < 0) {
    cout << "Enter a valid age: ";
    cin.clear();                 // reset the error state
    cin.ignore(1000, '\n');      // throw away the bad input
}
```

## Practice
1. Reverse a number.
2. Keep reading numbers until the user enters 0, then print the total and the average.
3. Count how many digits a number has.

=== for loops ===
```cpp
for (int i = 1; i <= 10; i++) {
    cout << "7 x " << i << " = " << 7 * i << "\n";
}
```

## Range-based for
```cpp
string word = "hello";
for (char c : word) cout << c << '-';
```

## Nested loops
```cpp
for (int i = 1; i <= 4; i++) {
    for (int j = 1; j <= i; j++) cout << "* ";
    cout << "\n";
}
```

## break and continue
```cpp
for (int i = 1; i <= 20; i++) {
    if (i % 3 == 0) continue;
    if (i > 14) break;
    cout << i << " ";
}
```

```output
1 2 4 5 7 8 10 11 13 14
```

## Practice
1. Print the first 15 Fibonacci numbers.
2. Print every prime number between 1 and 100.
3. Print a number pyramid.

=== Week 2 practice: menu calculator ===
This week's project uses `switch`, loops and input checking.

## The task
Build a calculator that keeps running until the user chooses Exit. It should support `+`, `-`, `*`, `/` and power, and stop the user from dividing by zero.

## A sample solution
```cpp
#include <iostream>
#include <cmath>
#include <iomanip>
using namespace std;

int main() {
    int choice;
    double a, b;
    cout << fixed << setprecision(2);

    do {
        cout << "\n=== CALCULATOR ===\n"
             << "1. Add\n2. Subtract\n3. Multiply\n4. Divide\n5. Power\n0. Exit\nChoose: ";
        cin >> choice;
        if (choice == 0) break;
        if (choice < 1 || choice > 5) {
            cout << "Invalid choice\n";
            continue;
        }

        cout << "Enter two numbers: ";
        cin >> a >> b;

        switch (choice) {
            case 1: cout << "Result: " << a + b << "\n"; break;
            case 2: cout << "Result: " << a - b << "\n"; break;
            case 3: cout << "Result: " << a * b << "\n"; break;
            case 4:
                if (b == 0) cout << "Cannot divide by zero\n";
                else cout << "Result: " << a / b << "\n";
                break;
            case 5: cout << "Result: " << pow(a, b) << "\n"; break;
        }
    } while (true);

    cout << "Goodbye!\n";
    return 0;
}
```

## Challenges
1. Add square root and percentage options.
2. Keep a running total that each new result adds to.
3. Count how many calculations were done, and print the count at the end.

## Week 2 checklist
- I can write `if/else` and `switch`.
- I can use every loop type, plus `break` and `continue`.
- I can check user input.
