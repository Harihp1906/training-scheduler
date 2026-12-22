=== Structures ===
A **structure** (`struct`) groups related variables of different types into one new type.

```c
#include <stdio.h>
#include <string.h>

struct Student {
    char name[30];
    int age;
    float gpa;
};

int main(void) {
    struct Student s1 = {"Asha", 21, 8.7f};
    struct Student s2;

    strcpy(s2.name, "Ravi");
    s2.age = 22;
    s2.gpa = 8.1f;

    printf("%s, %d, %.1f\n", s1.name, s1.age, s1.gpa);
    printf("%s, %d, %.1f\n", s2.name, s2.age, s2.gpa);
    return 0;
}
```

## An array of structures
```c
struct Student cls[3] = {
    {"Asha", 21, 8.7f}, {"Ravi", 22, 8.1f}, {"Meena", 20, 9.2f}
};
for (int i = 0; i < 3; i++)
    printf("%s\n", cls[i].name);
```

## Pointers to structures
Use `->` to reach a member through a pointer:

```c
struct Student *p = &s1;
p->age = 23;          // same as (*p).age = 23
```

## Passing a struct to a function
```c
void printStudent(const struct Student *s) {
    printf("%s (%d)\n", s->name, s->age);
}
```

## Practice
1. Create a `struct Book` with a title, an author and a price, and print two books.
2. Store 3 books in an array and print the most expensive one.
3. Write a function that raises a book's price by 10%, using a pointer.

=== typedef and enums ===
## typedef
`typedef` gives a type a new, shorter name:

```c
typedef struct {
    int x;
    int y;
} Point;

Point p = {3, 4};
printf("(%d, %d)\n", p.x, p.y);
```

Now you can write `Point` instead of `struct Point` everywhere.

## enum
An **enumeration** gives names to a set of whole-number constants:

```c
enum Level { BEGINNER, INTERMEDIATE, ADVANCED };   // 0, 1, 2

enum Level lvl = INTERMEDIATE;

switch (lvl) {
    case BEGINNER: printf("Start here\n"); break;
    case INTERMEDIATE: printf("Keep going\n"); break;
    case ADVANCED: printf("Expert path\n"); break;
}
```

Enums make code far easier to read than magic numbers like `if (lvl == 1)`.

## Choosing your own values
```c
enum Status { ACTIVE = 1, PAUSED = 5, DONE = 10 };
```

## Unions (for reference)
A `union` is like a struct, but all of its members share the same memory, so it holds only one of them at a time. Unions are used in low-level code to save memory.

## Practice
1. Create `typedef struct { char name[30]; int marks; } Student;` and use it.
2. Create an `enum Day` and print "Weekend" for Saturday and Sunday.
3. Add an `enum Level` field to your `Student` type.

=== malloc and free ===
So far every array has had a fixed size. **Dynamic memory** lets you choose the size while the program runs.

```c
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    printf("How many numbers? ");
    scanf("%d", &n);

    int *nums = malloc(n * sizeof(int));
    if (nums == NULL) {
        printf("Out of memory\n");
        return 1;
    }

    for (int i = 0; i < n; i++) {
        printf("Number %d: ", i + 1);
        scanf("%d", &nums[i]);
    }

    int sum = 0;
    for (int i = 0; i < n; i++) sum += nums[i];
    printf("Sum = %d\n", sum);

    free(nums);   // always give the memory back
    return 0;
}
```

## The functions (from stdlib.h)
- `malloc(bytes)`: allocates memory without setting its contents
- `calloc(count, size)`: allocates memory and sets it all to zero
- `realloc(ptr, newBytes)`: grows or shrinks a block
- `free(ptr)`: releases the memory

## Growing an array
```c
int *tmp = realloc(nums, 2 * n * sizeof(int));
if (tmp != NULL) nums = tmp;
```

> Every `malloc` needs exactly one `free`. Forgetting it causes a **memory leak**, and using memory after freeing it is a serious bug.

## Practice
1. Read n marks into a dynamic array and print the average.
2. Allocate an array with `calloc`, then print it to confirm it holds zeros.
3. Start with space for 2 numbers, and double it with `realloc` whenever it's full.

=== File handling ===
Files let programs keep data after they finish running.

## Writing to a file
```c
#include <stdio.h>

int main(void) {
    FILE *fp = fopen("students.txt", "w");
    if (fp == NULL) {
        printf("Could not open file\n");
        return 1;
    }
    fprintf(fp, "Asha 91\n");
    fprintf(fp, "Ravi 84\n");
    fclose(fp);
    return 0;
}
```

## Reading from a file
```c
FILE *fp = fopen("students.txt", "r");
char name[30];
int marks;
while (fscanf(fp, "%29s %d", name, &marks) == 2) {
    printf("%s scored %d\n", name, marks);
}
fclose(fp);
```

## File modes
- `"r"`: read. The file must already exist.
- `"w"`: write. Creates the file, or replaces what's in it.
- `"a"`: append to the end
- `"rb"`, `"wb"`: binary versions of read and write

## Reading line by line
```c
char line[100];
while (fgets(line, sizeof(line), fp) != NULL) {
    printf("%s", line);
}
```

> Always check whether `fopen` returned `NULL`, and always `fclose` a file when you're finished with it.

## Practice
1. Write 5 numbers to a file, then read them back and print their sum.
2. Count the lines in a text file.
3. Copy one file to another, character by character, with `fgetc` and `fputc`.

=== Final project: student record system ===
Congratulations on reaching the last day! Today's project brings together structures, arrays, functions, `switch`, loops and files.

## The features
1. Add a student (roll number, name, marks)
2. Show all students
3. Search for a student by roll number
4. Save to and load from `records.txt`

## A sample solution
```c
#include <stdio.h>

#define MAX 100

typedef struct {
    int roll;
    char name[30];
    float marks;
} Student;

Student list[MAX];
int count = 0;

void load(void) {
    FILE *fp = fopen("records.txt", "r");
    if (!fp) return;
    while (count < MAX &&
           fscanf(fp, "%d %29s %f", &list[count].roll, list[count].name, &list[count].marks) == 3)
        count++;
    fclose(fp);
}

void save(void) {
    FILE *fp = fopen("records.txt", "w");
    for (int i = 0; i < count; i++)
        fprintf(fp, "%d %s %.2f\n", list[i].roll, list[i].name, list[i].marks);
    fclose(fp);
}

void add(void) {
    if (count == MAX) { printf("List full\n"); return; }
    Student *s = &list[count];
    printf("Roll: ");  scanf("%d", &s->roll);
    printf("Name: ");  scanf("%29s", s->name);
    printf("Marks: "); scanf("%f", &s->marks);
    count++;
    save();
}

void showAll(void) {
    printf("%-6s %-15s %6s\n", "Roll", "Name", "Marks");
    for (int i = 0; i < count; i++)
        printf("%-6d %-15s %6.2f\n", list[i].roll, list[i].name, list[i].marks);
}

void search(void) {
    int r;
    printf("Roll to find: ");
    scanf("%d", &r);
    for (int i = 0; i < count; i++) {
        if (list[i].roll == r) {
            printf("Found: %s, %.2f\n", list[i].name, list[i].marks);
            return;
        }
    }
    printf("Not found\n");
}

int main(void) {
    int choice;
    load();
    do {
        printf("\n1. Add  2. Show all  3. Search  0. Exit\nChoose: ");
        scanf("%d", &choice);
        switch (choice) {
            case 1: add(); break;
            case 2: showAll(); break;
            case 3: search(); break;
        }
    } while (choice != 0);
    return 0;
}
```

## Challenges
1. Add a "Delete student" option.
2. Sort the students by marks before showing them.
3. Stop the program from accepting a roll number that already exists.

## 🎉 Course complete!
You now know the foundations of C: variables, operators, decisions, loops, arrays, strings, functions, pointers, structures, dynamic memory and files.

## What next?
- **C++ Object-Oriented Programming**, on this platform
- **Data structures in C**: linked lists, stacks and queues
- **Embedded programming** with Arduino

> Take the final exam from the course page to earn your certificate.
