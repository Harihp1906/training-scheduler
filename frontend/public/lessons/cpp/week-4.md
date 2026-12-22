=== References ===
A **reference** is another name for an existing variable.

```cpp
int score = 50;
int &ref = score;   // ref refers to score

ref = 80;
cout << score << "\n";   // 80
```

## Passing by reference
A function can change the caller's variable:

```cpp
void addBonus(int &marks, int bonus) {
    marks += bonus;
}

void swapValues(int &a, int &b) {
    int t = a;
    a = b;
    b = t;
}

int m = 70;
addBonus(m, 5);
cout << m << "\n";   // 75
```

## const references
Pass large objects quickly, without copying them, while stopping the function from changing them:

```cpp
void printName(const string &name) {
    cout << name << "\n";
}
```

## Rules
- A reference must be set when it's created.
- A reference can't be changed to refer to another variable.
- A reference can't be null.

## References in range-based for
```cpp
int nums[] = {1, 2, 3};
for (int &n : nums) n *= 10;   // changes the array itself
```

## Practice
1. Write `void doubleIt(int &x)` and test it.
2. Write `void minMax(const int arr[], int n, int &mn, int &mx)`.
3. Use a reference in a range-based for loop to add 5 to every mark.

=== Pointers ===
A **pointer** stores a memory address.

```cpp
int score = 50;
int *p = &score;   // p holds the address of score

cout << p << "\n";    // an address such as 0x61ff08
cout << *p << "\n";   // 50 (dereference)

*p = 90;
cout << score << "\n";   // 90
```

## Pointers compared with references
- A pointer can be **reseated** to point somewhere else. A reference can't.
- A pointer can be `nullptr`. A reference can't.
- A pointer needs `*` to reach the value. A reference doesn't.

## nullptr
```cpp
int *q = nullptr;
if (q != nullptr) cout << *q;
```

## Pointers to objects
```cpp
string city = "Chennai";
string *ps = &city;
cout << ps->length() << "\n";   // -> calls a method through a pointer
```

## Pointers to pointers
```cpp
int x = 5;
int *p1 = &x;
int **p2 = &p1;
cout << **p2 << "\n";   // 5
```

> Dereferencing `nullptr`, or a pointer you never set, is undefined behaviour and usually crashes the program.

## Practice
1. Print the address and value of three variables, using pointers.
2. Write `void swapPtr(int *a, int *b)`.
3. Use a pointer to change a `string` and call its methods with `->`.

=== Pointers and arrays ===
An array's name works like a pointer to its first element.

```cpp
int a[5] = {10, 20, 30, 40, 50};
int *p = a;

cout << *p << "\n";        // 10
cout << *(p + 2) << "\n";  // 30
cout << p[4] << "\n";      // 50
```

## Pointer arithmetic
`p + 1` moves to the **next element**, not the next byte.

```cpp
for (int *q = a; q != a + 5; q++) {
    cout << *q << " ";
}
```

## Passing arrays to functions
These two declarations mean the same thing:

```cpp
void print(int arr[], int n);
void print(int *arr, int n);
```

## C-style strings
```cpp
const char *msg = "Hello";
int len = 0;
while (msg[len] != '\0') len++;
cout << len << "\n";   // 5
```

## Practice
1. Print an array in reverse using only pointer arithmetic.
2. Find the sum of an array with a pointer-based loop.
3. Count the vowels in a C string with a pointer.

=== new and delete ===
**Dynamic memory** is created while the program runs, on the **heap**.

```cpp
int *p = new int(42);
cout << *p << "\n";
delete p;            // free the memory
p = nullptr;
```

## Dynamic arrays
```cpp
int n;
cout << "How many? ";
cin >> n;

int *marks = new int[n];
for (int i = 0; i < n; i++) cin >> marks[i];

int sum = 0;
for (int i = 0; i < n; i++) sum += marks[i];
cout << "Average: " << static_cast<double>(sum) / n << "\n";

delete[] marks;      // use delete[] for arrays
```

## Common mistakes
- **Memory leak:** forgetting `delete`.
- **Dangling pointer:** using a pointer after `delete`.
- **Double delete:** deleting the same memory twice.
- Mixing them up: `new[]` needs `delete[]`, and `new` needs `delete`.

> In modern C++ you'll rarely write `new` and `delete` yourself. You'll use `vector` (Week 7) and smart pointers (Week 8). Learning them still teaches you how memory works.

## Practice
1. Allocate a dynamic array of n doubles and find the largest.
2. Write a function that returns a `new` array of the first n squares, and remember to delete it.
3. Create a dynamic 2D array (an array of pointers) and free it correctly.

=== Week 4 practice: dynamic list ===
This week's project builds a list that grows, using `new` and `delete`.

## The task
Write a program that:
1. Starts with space for 2 numbers.
2. Lets the user add numbers until they type `-1`.
3. Doubles the space whenever the list is full.
4. Prints the numbers, their sum and the final capacity.

## A sample solution
```cpp
#include <iostream>
using namespace std;

int main() {
    int capacity = 2, size = 0;
    int *data = new int[capacity];

    int value;
    cout << "Enter numbers (-1 to stop):\n";
    while (cin >> value && value != -1) {
        if (size == capacity) {
            int newCap = capacity * 2;
            int *bigger = new int[newCap];
            for (int i = 0; i < size; i++) bigger[i] = data[i];
            delete[] data;
            data = bigger;
            capacity = newCap;
            cout << "(grew to " << capacity << ")\n";
        }
        data[size++] = value;
    }

    long long sum = 0;
    for (int i = 0; i < size; i++) {
        cout << data[i] << " ";
        sum += data[i];
    }
    cout << "\nSum: " << sum << ", capacity: " << capacity << "\n";

    delete[] data;
    return 0;
}
```

This is exactly how `std::vector` works inside!

## Challenges
1. Add a "remove last" feature.
2. Shrink the list when it is less than a quarter full.
3. Put the logic in functions: `push(int*&, int&, int&, int)`.

## Week 4 checklist
- I understand references and pointers.
- I can use pointer arithmetic with arrays.
- I can allocate and free dynamic memory.
