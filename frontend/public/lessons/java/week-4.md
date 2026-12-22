=== Arrays ===
An **array** holds a fixed number of values of the same type.

```java
int[] marks = {78, 92, 65, 88, 70};
String[] names = new String[3];   // starts as {null, null, null}
names[0] = "Asha";

System.out.println(marks[1]);        // 92
System.out.println(marks.length);    // 5
```

## Looping
```java
int sum = 0;
for (int m : marks) sum += m;
System.out.println("Average: " + (double) sum / marks.length);
```

## The Arrays helper class
```java
import java.util.Arrays;

Arrays.sort(marks);
System.out.println(Arrays.toString(marks));   // [65, 70, 78, 88, 92]
int pos = Arrays.binarySearch(marks, 88);     // 3
int[] copy = Arrays.copyOf(marks, 7);         // pads the extra places with 0
Arrays.fill(copy, 0);
```

## Out of bounds
```java
marks[5] = 10;
```

```output
ArrayIndexOutOfBoundsException: Index 5 out of bounds for length 5
```

## Practice
1. Read 5 numbers into an array and print them in reverse.
2. Find the largest and the smallest value without sorting.
3. Count how many times a given number appears in an array.

=== Multidimensional arrays ===
A 2D array is an array of arrays, like a table.

```java
int[][] grid = {
    {1, 2, 3},
    {4, 5, 6},
    {7, 8, 9}
};

System.out.println(grid[1][2]);   // 6

for (int[] row : grid) {
    for (int value : row) {
        System.out.print(value + " ");
    }
    System.out.println();
}
```

## Creating an empty 2D array
```java
int[][] marks = new int[3][4];   // 3 students x 4 subjects
marks[0][2] = 88;
```

## Jagged arrays
Each row can have a different length:

```java
int[][] jagged = new int[3][];
jagged[0] = new int[2];
jagged[1] = new int[4];
```

## Printing quickly
```java
System.out.println(Arrays.deepToString(grid));
```

## Practice
1. Print the sum of each row and each column of a 3 x 3 grid.
2. Print the transpose of a matrix.
3. Multiply two 2 x 2 matrices.

=== Methods ===
A **method** is a named block of code inside a class. (Other languages call these functions.)

```java
public class Main {

    static void greet(String name) {
        System.out.println("Hello, " + name + "!");
    }

    static int square(int x) {
        return x * x;
    }

    static double average(int[] nums) {
        int sum = 0;
        for (int n : nums) sum += n;
        return (double) sum / nums.length;
    }

    public static void main(String[] args) {
        greet("Asha");
        System.out.println(square(9));
        System.out.println(average(new int[]{70, 80, 90}));
    }
}
```

## The parts of a method
- `static`: belongs to the class, so you can call it from `main` without creating an object (Week 5).
- The **return type**: `void` means it returns nothing.
- **Parameters**: the input values.

## Pass by value
Java always passes a **copy**. For an object or an array, the copy is a copy of the *reference*, so the method can change the array's contents:

```java
static void doubleAll(int[] a) {
    for (int i = 0; i < a.length; i++) a[i] *= 2;
}
```

## Practice
1. Write `isPrime(int n)` that returns a `boolean`.
2. Write `maxOf(int[] arr)`.
3. Write `printTable(int n)` and call it for 2, 5 and 9.

=== Method overloading ===
**Overloading** means writing several methods with the same name but different parameters.

```java
static int add(int a, int b) {
    return a + b;
}

static double add(double a, double b) {
    return a + b;
}

static int add(int a, int b, int c) {
    return a + b + c;
}

public static void main(String[] args) {
    System.out.println(add(2, 3));        // 5
    System.out.println(add(2.5, 1.5));    // 4.0
    System.out.println(add(1, 2, 3));     // 6
}
```

Java chooses the right version from the number and the types of the arguments. Changing only the return type is **not** enough to overload a method.

## Variable arguments (varargs)
```java
static int sum(int... nums) {
    int total = 0;
    for (int n : nums) total += n;
    return total;
}

sum(1, 2);
sum(1, 2, 3, 4, 5);
```

## Practice
1. Overload `area()` for a square (one side), a rectangle (two sides) and a circle (a `double` radius).
2. Write `max(int... nums)`.
3. Overload `printInfo(String name)` and `printInfo(String name, int age)`.

=== Recursion ===
A **recursive** method calls itself. It needs a **base case** to stop.

## Factorial
```java
static long factorial(int n) {
    if (n <= 1) return 1;
    return n * factorial(n - 1);
}
```

## Fibonacci
```java
static int fib(int n) {
    if (n < 2) return n;
    return fib(n - 1) + fib(n - 2);
}
```

## Sum of an array
```java
static int sum(int[] a, int i) {
    if (i == a.length) return 0;
    return a[i] + sum(a, i + 1);
}
```

## Binary search
```java
static int search(int[] a, int target, int lo, int hi) {
    if (lo > hi) return -1;
    int mid = (lo + hi) / 2;
    if (a[mid] == target) return mid;
    if (a[mid] < target) return search(a, target, mid + 1, hi);
    return search(a, target, lo, mid - 1);
}
```

> Without a base case you get a `StackOverflowError`.

## Practice
1. Write `power(base, exp)` recursively.
2. Reverse a string recursively.
3. Check whether a string is a palindrome recursively.

## Week 4 checklist
- I can use 1D and 2D arrays and the `Arrays` class.
- I can write methods, overload them and use varargs.
- I understand recursion.
