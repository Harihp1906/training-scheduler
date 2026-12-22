=== Arrays ===
An **array** stores a fixed number of values of the same type.

```cpp
int marks[5] = {78, 92, 65, 88, 70};
int sum = 0;

for (int i = 0; i < 5; i++) {
    sum += marks[i];
}
cout << "Average: " << sum / 5.0 << "\n";
```

## Range-based for
```cpp
for (int m : marks) cout << m << " ";
```

## std::array (modern C++)
A safer fixed-size array that knows its own size:

```cpp
#include <array>
array<int, 5> scores = {78, 92, 65, 88, 70};
cout << scores.size() << " " << scores.at(2) << "\n";   // at() checks the bounds
```

## 2D arrays
```cpp
int grid[2][3] = {{1, 2, 3}, {4, 5, 6}};
for (auto &row : grid) {
    for (int v : row) cout << v << " ";
    cout << "\n";
}
```

## Sorting
```cpp
#include <algorithm>
sort(marks, marks + 5);
```

> Plain arrays don't check bounds. `marks[10]` is a silent bug. Prefer `std::array`, or `vector` (Week 7).

## Practice
1. Find the largest and the smallest value in an array.
2. Reverse an array in place.
3. Print the sum of each row of a 3 x 3 grid.

=== Functions ===
A **function** groups code under a name.

```cpp
#include <iostream>
using namespace std;

int square(int x) {
    return x * x;
}

void greet(string name) {
    cout << "Hello, " << name << "!\n";
}

int main() {
    greet("Ravi");
    cout << square(9) << "\n";
    return 0;
}
```

## Declarations
If you write a function below `main`, declare it above `main` first:

```cpp
double average(int a, int b, int c);   // declaration (prototype)
```

## Passing arrays
```cpp
int sumArray(const int arr[], int n) {
    int s = 0;
    for (int i = 0; i < n; i++) s += arr[i];
    return s;
}
```

## Pass by value
By default, a function gets a **copy** of each argument:

```cpp
void tryChange(int x) { x = 100; }   // the caller's variable stays the same
```

In Week 4 you'll learn **references**, which let a function change the caller's variable.

## Practice
1. Write `bool isPrime(int n)`.
2. Write `int maxOf(const int arr[], int n)`.
3. Write `double toFahrenheit(double c)` and print a table from 0 to 100 °C.

=== Function overloading and default arguments ===
## Overloading
Several functions can share one name if their parameters are different:

```cpp
int area(int side) { return side * side; }
int area(int w, int h) { return w * h; }
double area(double r) { return 3.14159 * r * r; }

cout << area(4) << " " << area(3, 5) << " " << area(2.0) << "\n";
```

```output
16 15 12.5664
```

## Default arguments
```cpp
double price(double amount, double gst = 0.18, double discount = 0) {
    return amount * (1 + gst) - discount;
}

price(1000);            // uses gst 0.18 and discount 0
price(1000, 0.05);      // uses discount 0
price(1000, 0.18, 100);
```

Default arguments must come **last** in the parameter list.

## inline functions
For very small functions, `inline` hints that the compiler can paste the code in place of the call:

```cpp
inline int cube(int x) { return x * x * x; }
```

## Practice
1. Overload `print()` for `int`, `double` and `string`.
2. Write `greet(string name, string msg = "Welcome")`.
3. Overload `max()` for two and for three numbers.

=== Recursion ===
A **recursive** function calls itself, and always needs a **base case**.

```cpp
long long factorial(int n) {
    if (n <= 1) return 1;
    return n * factorial(n - 1);
}

int fib(int n) {
    if (n < 2) return n;
    return fib(n - 1) + fib(n - 2);
}

int gcd(int a, int b) {
    if (b == 0) return a;
    return gcd(b, a % b);
}

int main() {
    cout << factorial(10) << "\n";  // 3628800
    cout << fib(10) << "\n";        // 55
    cout << gcd(48, 18) << "\n";    // 6
}
```

## Tower of Hanoi
A classic recursion problem:

```cpp
void hanoi(int n, char from, char to, char via) {
    if (n == 0) return;
    hanoi(n - 1, from, via, to);
    cout << "Move disk " << n << " from " << from << " to " << to << "\n";
    hanoi(n - 1, via, to, from);
}
```

## Practice
1. Write `power(base, exp)` recursively.
2. Print the digits of a number in reverse, recursively.
3. Run `hanoi(3, 'A', 'C', 'B')` and follow the moves.

=== Week 3 practice: grade book ===
This week's project uses arrays, functions and overloading.

## The task
Read the names and marks of 5 students. Then print each student's grade, the class average, and the topper. Split the work into functions.

## A sample solution
```cpp
#include <iostream>
#include <string>
#include <iomanip>
using namespace std;

const int N = 5;

char gradeFor(int m) {
    if (m >= 90) return 'A';
    if (m >= 75) return 'B';
    if (m >= 60) return 'C';
    if (m >= 40) return 'D';
    return 'F';
}

double average(const int marks[], int n) {
    int sum = 0;
    for (int i = 0; i < n; i++) sum += marks[i];
    return static_cast<double>(sum) / n;
}

int topIndex(const int marks[], int n) {
    int best = 0;
    for (int i = 1; i < n; i++) if (marks[i] > marks[best]) best = i;
    return best;
}

int main() {
    string names[N];
    int marks[N];

    for (int i = 0; i < N; i++) {
        cout << "Name " << i + 1 << ": ";
        cin >> names[i];
        cout << "Marks: ";
        cin >> marks[i];
    }

    cout << "\n" << left << setw(12) << "Name" << setw(8) << "Marks" << "Grade\n";
    for (int i = 0; i < N; i++)
        cout << left << setw(12) << names[i] << setw(8) << marks[i] << gradeFor(marks[i]) << "\n";

    cout << fixed << setprecision(2);
    cout << "\nClass average: " << average(marks, N) << "\n";
    int t = topIndex(marks, N);
    cout << "Topper: " << names[t] << " (" << marks[t] << ")\n";
    return 0;
}
```

## Challenges
1. Count how many students got each grade.
2. Sort the students by marks, keeping each name with its mark.
3. Add a second subject, using a 2D array.

## Week 3 checklist
- I can use arrays and `std::array`.
- I can write, overload and recurse functions.
