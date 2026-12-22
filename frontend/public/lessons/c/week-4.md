=== Arrays ===
An **array** stores several values of the same type, one after another in memory.

```c
#include <stdio.h>

int main(void) {
    int marks[5] = {78, 92, 65, 88, 70};
    int sum = 0;

    for (int i = 0; i < 5; i++) {
        printf("Student %d: %d\n", i + 1, marks[i]);
        sum += marks[i];
    }
    printf("Average: %.1f\n", sum / 5.0);
    return 0;
}
```

## Key facts
- The first index is `0`, and the last is `size - 1`.
- The size is fixed once the array is created.
- `int nums[10] = {0};` sets every element to 0.
- `sizeof(marks) / sizeof(marks[0])` gives the number of elements.

> C does **not** check array bounds. Writing to `marks[5]` here is a bug, and it can corrupt other variables.

## Reading values into an array
```c
int n, a[100];
printf("How many? ");
scanf("%d", &n);
for (int i = 0; i < n; i++) scanf("%d", &a[i]);
```

## Finding the largest
```c
int max = a[0];
for (int i = 1; i < n; i++)
    if (a[i] > max) max = a[i];
```

## Practice
1. Read 5 numbers and print them in reverse order.
2. Find the largest and the smallest value in an array.
3. Count how many even numbers an array contains.

=== Two-dimensional arrays ===
A **2D array** is a table of rows and columns.

```c
int grid[2][3] = {
    {1, 2, 3},
    {4, 5, 6}
};

printf("%d\n", grid[1][2]);   // 6 (row 1, column 2)
```

## Looping through a 2D array
```c
for (int r = 0; r < 2; r++) {
    for (int c = 0; c < 3; c++) {
        printf("%3d", grid[r][c]);
    }
    printf("\n");
}
```

## Adding two matrices
```c
int A[2][2] = {{1, 2}, {3, 4}};
int B[2][2] = {{5, 6}, {7, 8}};
int C[2][2];

for (int i = 0; i < 2; i++)
    for (int j = 0; j < 2; j++)
        C[i][j] = A[i][j] + B[i][j];
```

## A marks table
Rows can be students and columns can be subjects:

```c
int marks[3][4];   // 3 students, 4 subjects
```

## Practice
1. Read a 3 x 3 matrix and print the sum of each row.
2. Print the **transpose** of a matrix, swapping its rows and columns.
3. Add the numbers on the main diagonal of a 3 x 3 matrix.

=== Strings ===
In C, a string is an array of `char` that ends with the **null character** `'\0'`.

```c
char name[] = "Asha";   // stored as 'A' 's' 'h' 'a' '\0'
printf("%s\n", name);
printf("First letter: %c\n", name[0]);
```

## Reading strings
```c
char city[30];
printf("City: ");
scanf("%29s", city);   // stops at the first space; no & needed for arrays
```

To read a whole line, spaces included, use `fgets`:

```c
char full[50];
fgets(full, sizeof(full), stdin);
```

## Looping through a string
```c
char word[] = "programming";
int vowels = 0;
for (int i = 0; word[i] != '\0'; i++) {
    char ch = word[i];
    if (ch == 'a' || ch == 'e' || ch == 'i' || ch == 'o' || ch == 'u') vowels++;
}
printf("Vowels: %d\n", vowels);   // 3
```

## Character functions from ctype.h
```c
#include <ctype.h>
toupper('a');   // 'A'
isdigit('7');   // true
isalpha('x');   // true
```

## Practice
1. Read a word and print it one letter per line.
2. Count the uppercase letters, lowercase letters and digits in a string.
3. Convert a string to uppercase using `toupper`.

=== String functions ===
`<string.h>` has ready-made functions for working with strings.

```c
#include <stdio.h>
#include <string.h>

int main(void) {
    char first[30] = "Asha";
    char last[] = "Kumar";
    char full[60];

    printf("Length: %zu\n", strlen(first));   // 4

    strcpy(full, first);        // copy
    strcat(full, " ");          // join
    strcat(full, last);
    printf("%s\n", full);       // Asha Kumar

    if (strcmp(first, "Asha") == 0)
        printf("Names match\n");
    return 0;
}
```

## The main functions
- `strlen(s)`: the length, not counting `'\0'`
- `strcpy(dest, src)`: copy a string
- `strcat(dest, src)`: add `src` to the end of `dest`
- `strcmp(a, b)`: returns `0` if equal, a negative number if `a` comes first, a positive number otherwise
- `strncpy` and `strncat`: safer versions with a size limit

> Make sure the destination array is big enough for the result **plus** the `'\0'`.

## Reversing a string by hand
```c
char s[] = "hello";
int n = strlen(s);
for (int i = 0; i < n / 2; i++) {
    char t = s[i];
    s[i] = s[n - 1 - i];
    s[n - 1 - i] = t;
}
printf("%s\n", s);   // olleh
```

## Practice
1. Check whether a word is a palindrome (it reads the same backwards).
2. Read two names and print them in alphabetical order using `strcmp`.
3. Count the words in a sentence read with `fgets`.

=== Week 4 practice: student marks report ===
This week's project combines arrays, 2D arrays and strings.

## The task
Read the names of 3 students and their marks in 3 subjects. Then print a report with each student's total, average and grade, plus the class topper.

## A sample solution
```c
#include <stdio.h>

#define STUDENTS 3
#define SUBJECTS 3

int main(void) {
    char names[STUDENTS][30];
    int marks[STUDENTS][SUBJECTS];
    int topper = 0, bestTotal = -1;

    for (int i = 0; i < STUDENTS; i++) {
        printf("Name of student %d: ", i + 1);
        scanf("%29s", names[i]);
        for (int j = 0; j < SUBJECTS; j++) {
            printf("  Mark %d: ", j + 1);
            scanf("%d", &marks[i][j]);
        }
    }

    printf("\n%-10s %6s %8s %6s\n", "Name", "Total", "Average", "Grade");
    for (int i = 0; i < STUDENTS; i++) {
        int total = 0;
        for (int j = 0; j < SUBJECTS; j++) total += marks[i][j];
        float avg = total / (float)SUBJECTS;
        char grade = avg >= 90 ? 'A' : avg >= 75 ? 'B' : avg >= 60 ? 'C' : 'D';
        printf("%-10s %6d %8.2f %6c\n", names[i], total, avg, grade);
        if (total > bestTotal) { bestTotal = total; topper = i; }
    }
    printf("\nTopper: %s (%d)\n", names[topper], bestTotal);
    return 0;
}
```

## Challenges
1. Print the class average for each subject.
2. Sort the students by total, using bubble sort.
3. Print "FAIL" for any student with a subject mark below 35.

## Week 4 checklist
- I can use 1D and 2D arrays.
- I understand that strings end with `'\0'`.
- I can use the `string.h` functions.
