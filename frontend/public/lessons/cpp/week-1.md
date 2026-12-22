=== Introduction to C++ ===
Welcome to C++ Object-Oriented Programming! This course runs for **8 weeks**, at about **one hour a day, five days a week**.

## What is C++?
C++ was created by Bjarne Stroustrup in 1985 as "C with classes". It keeps the speed of C and adds **object-oriented programming**, **templates** and a large **standard library**.

## Where is C++ used?
- Game engines, such as Unreal Engine
- Web browsers like Chrome and Firefox
- High-speed trading systems
- Embedded systems, robotics and compilers

## Setting up
- **Compiler:** `g++` (part of GCC). Install it the same way as for C: MSYS2 on Windows, Xcode tools on macOS, `build-essential` on Linux.
- **Editor:** VS Code with the C/C++ extension.

```bash
g++ --version
g++ main.cpp -o main
./main
```

## Course roadmap
- **Weeks 1–2:** basics and control flow
- **Weeks 3–4:** arrays, functions, references and pointers
- **Weeks 5–6:** classes, inheritance and polymorphism
- **Week 7:** templates, the STL and exceptions
- **Week 8:** files, smart pointers and a final project

## Practice
1. Install `g++` and check the version.
2. Create a folder called `cpp-course`.
3. Write down one program you'd like to build by the end of the course.

=== Input and output with cout and cin ===
```cpp
#include <iostream>
using namespace std;

int main() {
    cout << "Hello, World!" << endl;
    return 0;
}
```

## Line by line
- `#include <iostream>` loads the input/output library.
- `using namespace std;` lets us write `cout` instead of `std::cout`.
- `cout <<` sends output to the screen.
- `endl` ends the line. `"\n"` does the same thing, and is a little faster.

## Reading input
```cpp
#include <iostream>
#include <string>
using namespace std;

int main() {
    string name;
    int age;

    cout << "Your name: ";
    cin >> name;
    cout << "Your age: ";
    cin >> age;

    cout << "Hi " << name << ", next year you'll be " << age + 1 << "\n";
    return 0;
}
```

## Reading a whole line
`cin >>` stops at the first space. Use `getline` for full names:

```cpp
string full;
getline(cin, full);
```

> After `cin >> age`, call `cin.ignore()` before `getline` to clear the leftover newline.

## Practice
1. Print your name, your college and your city on separate lines.
2. Read two numbers and print their sum.
3. Read a full name with `getline` and greet the user.

=== Variables and data types ===
```cpp
int age = 21;
double price = 99.5;
float rate = 4.5f;
char grade = 'A';
bool passed = true;
string name = "Asha";     // needs #include <string>

cout << name << " " << age << " " << price << " " << grade << " " << passed << "\n";
```

```output
Asha 21 99.5 A 1
```

`bool` prints as `1` or `0`. Write `cout << boolalpha;` first to print `true` and `false`.

## auto
The compiler works out the type for you:

```cpp
auto count = 10;      // int
auto pi = 3.14;       // double
```

## Constants
```cpp
const double GST = 0.18;
constexpr int MAX = 100;   // fixed when the program compiles
```

## Sizes
```cpp
cout << sizeof(int) << " " << sizeof(double) << "\n";
```

## Type conversion
```cpp
int total = 247;
double avg = static_cast<double>(total) / 3;
```

`static_cast` is the modern, safer way to cast in C++.

## Practice
1. Declare variables for a product's name, price and quantity, then print the total.
2. Print the sizes of `char`, `int`, `long long` and `double`.
3. Use `static_cast` to print the exact average of three `int` marks.

=== Operators ===
## Arithmetic
```cpp
int a = 17, b = 5;
cout << a + b << " " << a - b << " " << a * b << "\n";
cout << a / b << " " << a % b << "\n";       // 3 2
cout << static_cast<double>(a) / b << "\n";  // 3.4
```

## Assignment
```cpp
int x = 10;
x += 5;  x -= 2;  x *= 3;  x /= 13;   // x = 3
x++;     // 4
```

## Comparison and logical operators
```cpp
cout << boolalpha;
cout << (5 > 3) << " " << (5 == 3) << "\n";        // true false
cout << (5 > 3 && 2 > 1) << " " << !(5 > 3) << "\n"; // true false
```

## Math functions
```cpp
#include <cmath>
cout << sqrt(49) << " " << pow(2, 10) << " " << abs(-7) << "\n";
cout << round(4.6) << " " << ceil(4.1) << " " << floor(4.9) << "\n";
```

## Formatting decimals
```cpp
#include <iomanip>
cout << fixed << setprecision(2) << 3.14159 << "\n";   // 3.14
cout << setw(8) << 42 << "\n";                         // right-aligned in 8 spaces
```

## Practice
1. Convert seconds into hours, minutes and seconds.
2. Calculate simple interest, P × R × T / 100, and print it with 2 decimals.
3. Print the hypotenuse of a right triangle using `sqrt` and `pow`.

=== Strings ===
The C++ `string` class is much easier to use than C character arrays.

```cpp
#include <iostream>
#include <string>
using namespace std;

int main() {
    string first = "Asha";
    string last = "Kumar";
    string full = first + " " + last;

    cout << full << "\n";
    cout << full.length() << "\n";      // 10
    cout << full[0] << "\n";            // A
    cout << full.substr(5, 5) << "\n";  // Kumar
    return 0;
}
```

## Useful methods
```cpp
string s = "Learn C++ today";
s.find("C++");            // 6 (string::npos if not found)
s.replace(6, 3, "Java");  // "Learn Java today"
s.append("!");
s.insert(0, ">> ");
s.erase(0, 3);
s.empty();                // false
```

## Comparing
```cpp
if (first == "Asha") cout << "Match\n";
if (first < last) cout << first << " comes first\n";
```

## Looping through characters
```cpp
#include <cctype>
int vowels = 0;
for (char c : full) {
    c = tolower(c);
    if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') vowels++;
}
```

## Converting
```cpp
int n = stoi("42");
double d = stod("3.5");
string t = to_string(99);
```

## Practice
1. Read a sentence and count its words.
2. Check whether a word is a palindrome.
3. Turn a full name into initials, so that "Asha Kumar" becomes "A.K."

## Week 1 checklist
- I can compile with `g++`, and use `cout` and `cin`.
- I know the basic types, `auto` and `const`.
- I can use operators, `<cmath>` and `string`.
