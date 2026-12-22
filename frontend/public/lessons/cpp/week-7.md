=== Templates ===
**Templates** let you write code once and use it with any type.

## Function templates
```cpp
template <typename T>
T biggest(T a, T b) {
    return (a > b) ? a : b;
}

cout << biggest(3, 9) << "\n";          // int
cout << biggest(2.5, 1.5) << "\n";      // double
cout << biggest<string>("apple", "mango") << "\n";
```

## Class templates
```cpp
template <typename T>
class Box {
    T value;
public:
    Box(T v) : value(v) {}
    T get() const { return value; }
    void set(T v) { value = v; }
};

Box<int> b1(42);
Box<string> b2("hello");
cout << b1.get() << " " << b2.get() << "\n";
```

## Several type parameters
```cpp
template <typename K, typename V>
struct Pair {
    K key;
    V value;
};

Pair<string, int> p{"Asha", 91};
```

The whole **Standard Template Library (STL)** is built with templates: `vector<int>`, `map<string, int>` and the rest.

## Practice
1. Write `template <typename T> void swapAny(T &a, T &b)`.
2. Write a class template `Stack<T>` with `push`, `pop` and `top`, using an array inside.
3. Write `sumArray<T>(const T arr[], int n)`.

=== vector ===
`vector` is a dynamic array that grows by itself. It's the most used STL container.

```cpp
#include <vector>

vector<int> marks = {78, 92, 65};
marks.push_back(88);           // add to the end
marks.pop_back();              // remove the last item
marks.insert(marks.begin(), 50);

cout << marks.size() << "\n";
cout << marks[0] << " " << marks.at(1) << "\n";   // at() checks the bounds
cout << marks.front() << " " << marks.back() << "\n";

for (int m : marks) cout << m << " ";
```

## A vector of objects
```cpp
struct Student { string name; int marks; };

vector<Student> cls;
cls.push_back({"Asha", 91});
cls.push_back({"Ravi", 84});

for (const auto &s : cls) cout << s.name << ": " << s.marks << "\n";
```

## A 2D vector
```cpp
vector<vector<int>> grid(3, vector<int>(4, 0));   // 3 rows x 4 columns, all 0
grid[1][2] = 5;
```

## Useful functions
`clear()`, `empty()`, `resize(n)`, `erase(it)`, `reserve(n)`

> Prefer `vector` to raw arrays and `new[]`. It manages its own memory for you.

## Practice
1. Read numbers until the user enters -1, then print their average.
2. Remove every even number from a vector.
3. Store students in a `vector` and print the topper.

=== map and set ===
## map
A `map` stores **key → value** pairs, sorted by key:

```cpp
#include <map>

map<string, int> scores;
scores["Asha"] = 91;
scores["Ravi"] = 84;
scores.insert({"Meena", 77});

cout << scores["Asha"] << "\n";
if (scores.count("Kiran") == 0) cout << "Kiran not found\n";

for (const auto &[name, score] : scores) {   // C++17 structured binding
    cout << name << " -> " << score << "\n";
}
```

## Counting words
```cpp
map<string, int> freq;
string word;
istringstream in("the cat and the dog and the bird");   // needs <sstream>
while (in >> word) freq[word]++;
```

## set
A `set` stores **unique**, sorted values:

```cpp
#include <set>
set<int> s = {5, 1, 5, 3, 1};
s.insert(4);
for (int x : s) cout << x << " ";   // 1 3 4 5
cout << "\n" << s.count(3) << "\n";  // 1
```

## Unordered versions
`unordered_map` and `unordered_set` use hashing. They're usually faster, but they don't keep any order.

## Practice
1. Build a phone book with a `map<string, string>`.
2. Count how many times each character appears in a string.
3. Find the unique words in a sentence, using `set`.

=== Iterators and algorithms ===
## Iterators
An **iterator** points to an element in a container, much like a pointer:

```cpp
vector<int> v = {10, 20, 30};
for (auto it = v.begin(); it != v.end(); ++it) {
    cout << *it << " ";
}
```

## The algorithm header
```cpp
#include <algorithm>
#include <numeric>

vector<int> v = {42, 7, 19, 88, 3, 19};

sort(v.begin(), v.end());                          // 3 7 19 19 42 88
sort(v.begin(), v.end(), greater<int>());          // descending
reverse(v.begin(), v.end());

auto it = find(v.begin(), v.end(), 42);
if (it != v.end()) cout << "Found at " << (it - v.begin()) << "\n";

cout << count(v.begin(), v.end(), 19) << "\n";               // 2
cout << *max_element(v.begin(), v.end()) << "\n";            // 88
cout << accumulate(v.begin(), v.end(), 0) << "\n";           // 178

int big = count_if(v.begin(), v.end(), [](int x) { return x > 10; });
```

## Lambdas
`[](int x) { return x > 10; }` is a **lambda**, a small function written right where it's used. `[ ]` can capture variables from around it:

```cpp
int limit = 20;
auto above = count_if(v.begin(), v.end(), [limit](int x) { return x > limit; });
```

## Sorting objects
```cpp
sort(cls.begin(), cls.end(), [](const Student &a, const Student &b) {
    return a.marks > b.marks;
});
```

## Practice
1. Sort a vector of names alphabetically, then by length.
2. Remove the duplicates from a vector using `sort` + `unique` + `erase`.
3. Find how many students scored above the average.

=== Exceptions ===
**Exceptions** handle errors without crashing the program.

```cpp
#include <stdexcept>

double divide(double a, double b) {
    if (b == 0) throw invalid_argument("Division by zero");
    return a / b;
}

int main() {
    try {
        cout << divide(10, 2) << "\n";
        cout << divide(5, 0) << "\n";
    } catch (const invalid_argument &e) {
        cout << "Error: " << e.what() << "\n";
    }
}
```

```output
5
Error: Division by zero
```

## Standard exceptions
- `invalid_argument`, `out_of_range`, `runtime_error`, `logic_error`
- `vector::at()` throws `out_of_range`.

```cpp
vector<int> v = {1, 2, 3};
try {
    v.at(10);
} catch (const out_of_range &e) {
    cout << "Bad index\n";
}
```

## Your own exceptions
```cpp
class InsufficientFunds : public runtime_error {
public:
    InsufficientFunds(double need)
        : runtime_error("Need " + to_string(need) + " more") {}
};
```

## Catching everything
```cpp
catch (...) { cout << "Unknown error\n"; }
```

> Catch exceptions by `const &`. Throw them for real errors, not for normal program flow.

## Practice
1. Make `withdraw()` in your bank account throw `InsufficientFunds`.
2. Read an index from the user and catch `out_of_range` from `vector::at`.
3. Convert text to a number with `stoi` and catch `invalid_argument`.

## Week 7 checklist
- I can write function and class templates.
- I can use `vector`, `map`, `set` and the algorithms.
- I can throw and catch exceptions.
