=== Generics ===
**Generics** let classes and methods work with any type while staying type-safe. The `<String>` in `List<String>` is a generic type argument.

## Why generics?
```java
List<String> names = new ArrayList<>();
names.add("Asha");
// names.add(42);   // compile error: caught early
String first = names.get(0);   // no cast needed
```

## A generic class
```java
class Box<T> {
    private T value;

    Box(T value) { this.value = value; }

    T get() { return value; }
}

Box<Integer> intBox = new Box<>(42);
Box<String> strBox = new Box<>("hello");
System.out.println(intBox.get() + 1);
System.out.println(strBox.get().toUpperCase());
```

## A generic method
```java
static <T> void printAll(List<T> items) {
    for (T item : items) System.out.println(item);
}
```

## Bounded types
```java
static <T extends Number> double sum(List<T> nums) {
    double total = 0;
    for (T n : nums) total += n.doubleValue();
    return total;
}
```

## A Pair class with two types
```java
class Pair<K, V> {
    K key; V value;
    Pair(K key, V value) { this.key = key; this.value = value; }
}
Pair<String, Integer> p = new Pair<>("Asha", 91);
```

## Practice
1. Write a generic `Box<T>` with a `set()` method.
2. Write `static <T> T lastOf(List<T> list)`.
3. Write a `sum` method that accepts `List<Integer>` and `List<Double>`.

=== Lambda expressions ===
A **lambda** is a short, unnamed function: `(parameters) -> expression`.

```java
// before lambdas: an anonymous class
Runnable r1 = new Runnable() {
    public void run() { System.out.println("Hello"); }
};

// with a lambda
Runnable r2 = () -> System.out.println("Hello");
r2.run();
```

## Lambdas with collections
```java
List<String> names = new ArrayList<>(List.of("Ravi", "Asha", "Meena"));

names.forEach(n -> System.out.println(n));
names.removeIf(n -> n.length() < 5);
names.sort((a, b) -> a.compareTo(b));
```

## Built-in functional interfaces (java.util.function)
```java
Predicate<Integer> isEven = n -> n % 2 == 0;
Function<String, Integer> length = s -> s.length();
Consumer<String> printer = s -> System.out.println(">> " + s);
Supplier<Double> random = () -> Math.random();
BinaryOperator<Integer> add = (a, b) -> a + b;

System.out.println(isEven.test(4));      // true
System.out.println(length.apply("Java"));// 4
printer.accept("hi");
System.out.println(add.apply(2, 3));     // 5
```

## Method references
A shorter way to write a lambda that only calls an existing method:

```java
names.forEach(System.out::println);
names.sort(String::compareTo);
```

## Practice
1. Use a `Predicate` to filter the words longer than 4 letters.
2. Sort a list of strings by length using a lambda.
3. Write a `BinaryOperator<Integer>` for multiplication and use it.

=== Streams ===
The **Stream API** processes collections in a clean, step-by-step pipeline.

```java
import java.util.*;
import java.util.stream.*;

List<Integer> marks = List.of(45, 78, 92, 60, 88, 35);

List<Integer> passed = marks.stream()
        .filter(m -> m >= 40)       // keep the passing marks
        .sorted()                   // put them in order
        .collect(Collectors.toList());

System.out.println(passed);   // [45, 60, 78, 88, 92]
```

## Common operations
```java
marks.stream().map(m -> m + 5).toList();               // transform
marks.stream().mapToInt(Integer::intValue).sum();      // total
marks.stream().mapToInt(i -> i).average().orElse(0);   // average
marks.stream().max(Integer::compare).get();            // highest
marks.stream().filter(m -> m > 80).count();            // count
marks.stream().anyMatch(m -> m == 100);                // any?
```

## Streams of objects
```java
record Student(String name, String course, int marks) {}

List<Student> students = List.of(
    new Student("Asha", "Java", 91),
    new Student("Ravi", "Python", 84),
    new Student("Meena", "Java", 77));

List<String> javaNames = students.stream()
        .filter(s -> s.course().equals("Java"))
        .map(Student::name)
        .toList();

Map<String, Double> avgByCourse = students.stream()
        .collect(Collectors.groupingBy(Student::course,
                 Collectors.averagingInt(Student::marks)));
```

A `record` is a short way to create a simple data class (Java 16+).

## Practice
1. Print the squares of the even numbers from a list.
2. Find the student with the highest marks.
3. Group a list of words by their first letter.

=== File I/O ===
The `java.nio.file` package makes reading and writing files simple.

## Writing and reading the whole file
```java
import java.nio.file.*;
import java.io.IOException;
import java.util.List;

Path file = Path.of("notes.txt");

try {
    Files.writeString(file, "Line one\nLine two\n");
    String content = Files.readString(file);
    System.out.println(content);

    List<String> lines = Files.readAllLines(file);
    System.out.println(lines.size() + " lines");
} catch (IOException e) {
    System.out.println("File error: " + e.getMessage());
}
```

## Appending
```java
Files.writeString(file, "Line three\n", StandardOpenOption.APPEND);
```

## Large files: reading line by line
```java
try (var reader = Files.newBufferedReader(Path.of("big.csv"))) {
    String line;
    while ((line = reader.readLine()) != null) {
        String[] parts = line.split(",");
        System.out.println(parts[0]);
    }
}
```

## Streams with files
```java
try (Stream<String> lines = Files.lines(Path.of("students.csv"))) {
    long count = lines.filter(l -> l.contains("Java")).count();
    System.out.println(count);
}
```

## Checking files and folders
```java
Files.exists(file);
Files.createDirectories(Path.of("data/reports"));
Files.delete(file);
```

## Practice
1. Save a list of names to a file, one per line, and read them back.
2. Read a CSV file of marks and print the average.
3. Count the words in a text file.

=== Threads basics ===
A **thread** is a separate path of execution. Several threads let a program do several things at the same time.

## Creating threads
```java
Runnable task = () -> {
    for (int i = 1; i <= 3; i++) {
        System.out.println(Thread.currentThread().getName() + " step " + i);
        try { Thread.sleep(200); } catch (InterruptedException e) { }
    }
};

Thread t1 = new Thread(task, "Worker-1");
Thread t2 = new Thread(task, "Worker-2");
t1.start();          // start(), not run()
t2.start();
t1.join();           // wait for the thread to finish
t2.join();
System.out.println("All done");
```

The two workers' lines may come out in a different order each time.

## Race conditions
When two threads change the same variable, updates can get lost:

```java
class Counter {
    private int count = 0;
    synchronized void increment() { count++; }   // one thread at a time
    int get() { return count; }
}
```

`synchronized` lets only one thread run the method at a time.

## Executor service
In real applications, use a thread pool instead of creating threads yourself:

```java
import java.util.concurrent.*;

ExecutorService pool = Executors.newFixedThreadPool(3);
for (int i = 1; i <= 5; i++) {
    int id = i;
    pool.submit(() -> System.out.println("Task " + id + " on " + Thread.currentThread().getName()));
}
pool.shutdown();
```

## Practice
1. Start two threads that print the numbers 1–5 with a short sleep.
2. Show a race condition with an unsynchronised counter, then fix it.
3. Use an `ExecutorService` to run 10 small tasks.

## Week 9 checklist
- I can write generic classes and methods.
- I can use lambdas, method references and streams.
- I can read and write files.
- I understand basic threads and `synchronized`.
