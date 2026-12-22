=== ArrayList ===
An `ArrayList` is a resizable array. It's the most used collection in Java.

```java
import java.util.ArrayList;
import java.util.List;

List<String> courses = new ArrayList<>();
courses.add("Java");
courses.add("Python");
courses.add(1, "SQL");          // insert at a position

System.out.println(courses);            // [Java, SQL, Python]
System.out.println(courses.get(0));     // Java
System.out.println(courses.size());     // 3

courses.set(2, "React");                // replace
courses.remove("SQL");                  // remove by value
System.out.println(courses.contains("Java"));  // true
```

## Looping
```java
for (String c : courses) System.out.println(c);

for (int i = 0; i < courses.size(); i++) {
    System.out.println(i + ": " + courses.get(i));
}

courses.forEach(c -> System.out.println(c.toUpperCase()));
```

## A list of objects
```java
List<Student> students = new ArrayList<>();
students.add(new Student("Asha", "Java"));
```

## Fixed lists
```java
List<String> days = List.of("Mon", "Tue", "Wed");   // can't be changed
```

## Practice
1. Read names until the user types `done`, then print them all.
2. Remove every name that starts with "A". Use `removeIf(n -> n.startsWith("A"))`.
3. Store 5 marks in an `ArrayList<Integer>` and print their average.

=== LinkedList and iterators ===
## LinkedList
A `LinkedList` stores elements as linked nodes. Adding or removing items at either end is fast.

```java
import java.util.LinkedList;

LinkedList<String> queue = new LinkedList<>();
queue.add("Asha");
queue.addFirst("Ravi");
queue.addLast("Meena");

System.out.println(queue);            // [Ravi, Asha, Meena]
System.out.println(queue.getFirst()); // Ravi
queue.removeFirst();
```

## ArrayList or LinkedList?
- **ArrayList:** fast access by index, so it's the best default choice.
- **LinkedList:** fast at adding and removing at the ends, so it suits queues.

## Iterators
An `Iterator` walks through any collection, and lets you remove items **safely** while you go:

```java
import java.util.Iterator;

List<Integer> nums = new ArrayList<>(List.of(5, 12, 8, 20, 3));
Iterator<Integer> it = nums.iterator();
while (it.hasNext()) {
    if (it.next() < 10) it.remove();
}
System.out.println(nums);   // [12, 20]
```

> Removing items inside a for-each loop throws `ConcurrentModificationException`. Use an iterator or `removeIf` instead.

## Queue and Deque
```java
Queue<String> line = new LinkedList<>();
line.offer("A");
line.offer("B");
System.out.println(line.poll());   // A (first in, first out)

Deque<Integer> stack = new ArrayDeque<>();
stack.push(1);
stack.push(2);
System.out.println(stack.pop());   // 2 (last in, first out)
```

## Practice
1. Simulate a ticket counter queue with `offer` and `poll`.
2. Reverse a word using a `Deque` as a stack.
3. Remove the odd numbers from a list using an iterator.

=== HashMap ===
A `HashMap` stores **key → value** pairs, and finds a value by its key very quickly.

```java
import java.util.HashMap;
import java.util.Map;

Map<String, Integer> scores = new HashMap<>();
scores.put("Asha", 91);
scores.put("Ravi", 84);
scores.put("Asha", 95);          // replaces the old value

System.out.println(scores.get("Asha"));              // 95
System.out.println(scores.getOrDefault("Kiran", 0)); // 0
System.out.println(scores.containsKey("Ravi"));      // true
scores.remove("Ravi");
```

## Looping
```java
for (Map.Entry<String, Integer> e : scores.entrySet()) {
    System.out.println(e.getKey() + " -> " + e.getValue());
}

scores.forEach((name, score) -> System.out.println(name + ": " + score));
```

## Counting words
```java
String text = "the cat and the dog and the bird";
Map<String, Integer> counts = new HashMap<>();
for (String w : text.split(" ")) {
    counts.merge(w, 1, Integer::sum);
}
System.out.println(counts);
```

## Other maps
- `LinkedHashMap`: keeps the order you inserted the keys.
- `TreeMap`: keeps the keys sorted.

## Practice
1. Build a phone book with a `HashMap<String, String>` and search it.
2. Count how many times each character appears in a word.
3. Print a `TreeMap` of student scores, sorted by name.

=== HashSet ===
A `HashSet` stores **unique** values with no particular order.

```java
import java.util.HashSet;
import java.util.Set;

Set<String> tags = new HashSet<>();
tags.add("java");
tags.add("oop");
tags.add("java");            // ignored: it's a duplicate

System.out.println(tags.size());          // 2
System.out.println(tags.contains("oop")); // true
```

## Removing duplicates from a list
```java
List<Integer> nums = List.of(3, 1, 3, 2, 1);
Set<Integer> unique = new HashSet<>(nums);
System.out.println(unique);   // [1, 2, 3]
```

## Set operations
```java
Set<String> a = new HashSet<>(Set.of("Asha", "Ravi", "Meena"));
Set<String> b = new HashSet<>(Set.of("Ravi", "Kiran"));

Set<String> union = new HashSet<>(a);
union.addAll(b);

Set<String> common = new HashSet<>(a);
common.retainAll(b);

System.out.println(union);    // all four names
System.out.println(common);   // [Ravi]
```

## Other sets
- `LinkedHashSet`: keeps the insertion order.
- `TreeSet`: keeps the values sorted.

> To store your own objects in a `HashSet` or as `HashMap` keys, override both `equals()` and `hashCode()`.

## Practice
1. Find the unique words in a paragraph.
2. Find the students enrolled in both the Java and the Python courses.
3. Print the unique letters of a word in sorted order, using `TreeSet`.

=== Sorting with Comparable and Comparator ===
## Sorting simple lists
```java
List<Integer> nums = new ArrayList<>(List.of(42, 7, 19));
Collections.sort(nums);                          // [7, 19, 42]
nums.sort(Collections.reverseOrder());           // [42, 19, 7]
```

## Comparable: the natural order
Implement `Comparable` to tell Java how objects of your class sort by default:

```java
class Student implements Comparable<Student> {
    String name;
    int marks;

    Student(String name, int marks) { this.name = name; this.marks = marks; }

    @Override
    public int compareTo(Student other) {
        return Integer.compare(this.marks, other.marks);   // ascending by marks
    }

    public String toString() { return name + "(" + marks + ")"; }
}

List<Student> list = new ArrayList<>(List.of(
    new Student("Asha", 91), new Student("Ravi", 84), new Student("Meena", 95)));
Collections.sort(list);
System.out.println(list);   // [Ravi(84), Asha(91), Meena(95)]
```

## Comparator: any other order
```java
list.sort(Comparator.comparing(s -> s.name));                 // by name
list.sort(Comparator.comparingInt((Student s) -> s.marks).reversed());  // by marks, highest first
list.sort(Comparator.comparing((Student s) -> s.name.length())
                    .thenComparing(s -> s.name));             // two-level sort
```

## compareTo return values
- negative: this object comes **before** the other one
- zero: they are equal
- positive: this object comes **after** the other one

## Practice
1. Sort a list of books by price, then by title.
2. Make `Employee` comparable by salary.
3. Print the top 3 students by marks.

## Week 8 checklist
- I can use `ArrayList`, `LinkedList`, `HashMap` and `HashSet`.
- I can iterate collections safely.
- I can sort with `Comparable` and `Comparator`.
