=== File handling ===
`<fstream>` lets programs read and write files.

- `ofstream`: writes to a file
- `ifstream`: reads from a file
- `fstream`: both

## Writing
```cpp
#include <fstream>

ofstream out("students.txt");
if (!out) {
    cout << "Could not open file\n";
    return 1;
}
out << "Asha 91\n";
out << "Ravi 84\n";
out.close();
```

## Reading
```cpp
ifstream in("students.txt");
string name;
int marks;
while (in >> name >> marks) {
    cout << name << " scored " << marks << "\n";
}
```

## Reading line by line
```cpp
ifstream in("notes.txt");
string line;
while (getline(in, line)) {
    cout << line << "\n";
}
```

## Appending
```cpp
ofstream log("log.txt", ios::app);
log << "Program started\n";
```

> Files close automatically when the stream object goes out of scope. This is called **RAII**, and it's a core C++ idea.

## Practice
1. Save a vector of numbers to a file, then read it back and print the sum.
2. Count the lines and words in a text file.
3. Read a CSV line like `Asha,91` using `getline(ss, field, ',')` with a `stringstream`.

=== Smart pointers ===
**Smart pointers** free their memory automatically, so there's no `delete` and no memory leaks. They live in `<memory>`.

## unique_ptr: a single owner
```cpp
#include <memory>

auto p = make_unique<int>(42);
cout << *p << "\n";
// the memory is freed automatically at the end of the scope

auto acc = make_unique<BankAccount>("Asha", 5000);
acc->deposit(100);
```

A `unique_ptr` can't be copied. It can only be **moved**:

```cpp
auto q = std::move(p);   // p is now empty
```

## shared_ptr: shared ownership
```cpp
auto a = make_shared<string>("hello");
auto b = a;                       // both own the string
cout << a.use_count() << "\n";    // 2
```

The memory is freed when the **last** `shared_ptr` is destroyed.

## Polymorphism with smart pointers
```cpp
vector<unique_ptr<Shape>> shapes;
shapes.push_back(make_unique<Circle>(2));
shapes.push_back(make_unique<Rectangle>(3, 4));
for (const auto &s : shapes) s->describe();
// no delete needed!
```

## Which one should I use?
- Use `unique_ptr` by default.
- Use `shared_ptr` only when ownership really is shared.
- Avoid raw `new` and `delete` in modern C++.

## Practice
1. Rewrite last week's shapes example with `unique_ptr`.
2. Show `use_count()` changing as `shared_ptr` copies are created and destroyed.
3. Move a `unique_ptr` into a function that takes ownership of it.

=== Final project part 1: inventory plan ===
Over the next two days you'll build an **Inventory Manager** for a small shop. It uses classes, inheritance, polymorphism, the STL, exceptions, files and smart pointers.

## The features
1. Add products: general items, and perishable items that have an expiry date.
2. List every product with its value.
3. Update the stock: sell and restock.
4. Search for a product by name.
5. Show the items that are low on stock (fewer than 5).
6. Save to and load from a file.

## The class design
```text
Product (abstract)
  ├── GeneralItem
  └── PerishableItem (adds expiryDays)
Inventory
  └── map<int, unique_ptr<Product>>
```

## Today: the product classes
```cpp
#include <iostream>
#include <string>
#include <stdexcept>
using namespace std;

class Product {
protected:
    int id;
    string name;
    double price;
    int qty;
public:
    Product(int id, string name, double price, int qty)
        : id(id), name(move(name)), price(price), qty(qty) {}
    virtual ~Product() = default;

    int getId() const { return id; }
    const string &getName() const { return name; }
    int getQty() const { return qty; }
    double value() const { return price * qty; }

    void sell(int n) {
        if (n <= 0 || n > qty) throw invalid_argument("Not enough stock");
        qty -= n;
    }
    void restock(int n) { if (n > 0) qty += n; }

    virtual string type() const = 0;
    virtual void print() const {
        cout << id << " | " << name << " | Rs " << price << " x " << qty
             << " = " << value() << " | " << type();
    }
};

class GeneralItem : public Product {
public:
    using Product::Product;   // inherit the constructor
    string type() const override { return "General"; }
};

class PerishableItem : public Product {
    int expiryDays;
public:
    PerishableItem(int id, string n, double p, int q, int days)
        : Product(id, move(n), p, q), expiryDays(days) {}
    string type() const override { return "Perishable"; }
    void print() const override {
        Product::print();
        cout << " (expires in " << expiryDays << " days)";
    }
};
```

## Your tasks today
1. Type the classes into `inventory.cpp`.
2. In `main`, create one product of each kind and call `print()`, `sell()` and `restock()`.
3. Try to sell more than the stock, and catch the exception.

=== Final project part 2: build it ===
Today you'll add the `Inventory` class and the menu.

```cpp
#include <map>
#include <memory>
#include <vector>

class Inventory {
    map<int, unique_ptr<Product>> items;
    int nextId = 1;
public:
    void addGeneral(const string &n, double p, int q) {
        items[nextId] = make_unique<GeneralItem>(nextId, n, p, q);
        nextId++;
    }
    void addPerishable(const string &n, double p, int q, int days) {
        items[nextId] = make_unique<PerishableItem>(nextId, n, p, q, days);
        nextId++;
    }
    Product &get(int id) {
        auto it = items.find(id);
        if (it == items.end()) throw out_of_range("No product with that id");
        return *it->second;
    }
    void listAll() const {
        double total = 0;
        for (const auto &[id, p] : items) {
            p->print();
            cout << "\n";
            total += p->value();
        }
        cout << "Total stock value: Rs " << total << "\n";
    }
    void lowStock(int limit = 5) const {
        for (const auto &[id, p] : items)
            if (p->getQty() < limit) cout << "LOW: " << p->getName() << " (" << p->getQty() << ")\n";
    }
};

int main() {
    Inventory inv;
    inv.addGeneral("Notebook", 40, 25);
    inv.addPerishable("Milk", 30, 4, 3);

    int choice;
    do {
        cout << "\n1.List 2.Sell 3.Restock 4.Low stock 0.Exit: ";
        cin >> choice;
        try {
            if (choice == 1) inv.listAll();
            else if (choice == 2 || choice == 3) {
                int id, n;
                cout << "Id and quantity: ";
                cin >> id >> n;
                if (choice == 2) inv.get(id).sell(n);
                else inv.get(id).restock(n);
                cout << "Done\n";
            }
            else if (choice == 4) inv.lowStock();
        } catch (const exception &e) {
            cout << "Error: " << e.what() << "\n";
        }
    } while (choice != 0);
}
```

## Test plan
- List all products, and check the total value.
- Sell more than the stock: you see an error message.
- Use an id that doesn't exist: you see an error message.
- Restock Milk and check that it disappears from the low-stock list.

=== Review and next steps ===
## Extension tasks for the project
1. **Save and load:** write each product as a line of text (`type,name,price,qty,days`) with `ofstream`, and read it back at startup.
2. **Search:** find products whose name contains some text, using `string::find`.
3. **Sorting:** list products by value, using `sort` and a lambda on a vector of pointers.

## Course review
You've learned:
- **Basics:** I/O, types, operators and strings
- **Control flow:** decisions and loops
- **Functions:** overloading, default arguments and recursion
- **Memory:** references, pointers, `new`/`delete` and smart pointers
- **OOP:** classes, constructors, encapsulation, static members, inheritance, virtual functions, abstract classes and operator overloading
- **Generic code:** templates, the STL containers and algorithms
- **Robust code:** exceptions and files

## What to learn next
- **Data structures and algorithms in C++**, for competitive programming and interviews
- **Modern C++** (C++17/20): `optional`, `variant`, ranges and concepts
- **Game development** with Unreal Engine, or **graphics** with SFML
- **Build tools:** CMake

> 🎉 Congratulations on completing C++ Object-Oriented Programming! Take the final exam to earn your certificate.
