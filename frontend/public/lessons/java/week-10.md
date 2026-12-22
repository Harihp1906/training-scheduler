=== Planning the project ===
Welcome to the final week! You'll build a **Library Management System** that uses everything from the course: classes, inheritance, interfaces, enums, exceptions, collections, streams and files.

## The requirements
1. Add books (an ISBN, a title, an author and a category).
2. Register members.
3. Issue a book to a member, with at most 3 books per member.
4. Return a book.
5. Search for books by title or author.
6. Show the available and issued books.
7. Save the data to files and load it when the program starts.

## Design: the classes
- `Book`: holds a book's details and its status
- `Member`: holds a member's details and the books they have borrowed
- `Category`: an enum (FICTION, SCIENCE, TECH, HISTORY)
- `LibraryException`: a custom exception
- `Library`: the service that does the work
- `Main`: the menu

## Plan before you code
Draw a simple diagram on paper:

```text
Library
  ├── Map<String, Book>   books   (key = ISBN)
  └── Map<Integer, Member> members (key = id)
Member ── borrows ──> Book (max 3)
```

## Today's tasks
1. Create a new project folder called `library-system`.
2. Write down the menu options your program will show.
3. Write the `Category` enum and `LibraryException`:

```java
public enum Category { FICTION, SCIENCE, TECH, HISTORY }

public class LibraryException extends Exception {
    public LibraryException(String message) { super(message); }
}
```

=== Model classes ===
Today you'll write the `Book` and `Member` classes.

```java
public class Book {
    private final String isbn;
    private final String title;
    private final String author;
    private final Category category;
    private Integer issuedTo;   // member id, or null when available

    public Book(String isbn, String title, String author, Category category) {
        this.isbn = isbn;
        this.title = title;
        this.author = author;
        this.category = category;
    }

    public String getIsbn() { return isbn; }
    public String getTitle() { return title; }
    public String getAuthor() { return author; }
    public Category getCategory() { return category; }
    public boolean isAvailable() { return issuedTo == null; }
    public Integer getIssuedTo() { return issuedTo; }
    void issueTo(int memberId) { issuedTo = memberId; }
    void markReturned() { issuedTo = null; }

    @Override
    public String toString() {
        return String.format("%-6s %-28s %-18s %-8s %s",
                isbn, title, author, category, isAvailable() ? "Available" : "Issued");
    }
}
```

```java
import java.util.ArrayList;
import java.util.List;

public class Member {
    public static final int MAX_BOOKS = 3;
    private final int id;
    private final String name;
    private final List<String> borrowed = new ArrayList<>();

    public Member(int id, String name) {
        this.id = id;
        this.name = name;
    }

    public int getId() { return id; }
    public String getName() { return name; }
    public List<String> getBorrowed() { return borrowed; }
    public boolean canBorrow() { return borrowed.size() < MAX_BOOKS; }

    @Override
    public String toString() {
        return id + " - " + name + " (" + borrowed.size() + " books)";
    }
}
```

## Notice the design
- The fields are `private`, so the data is encapsulated.
- `issueTo` and `markReturned` have **package** access: only the `Library` class, in the same package, should call them.
- `MAX_BOOKS` is a `static final` constant.

## Today's tasks
1. Type both classes.
2. Create two books and one member in a test `main`, and print them.

=== The library service ===
The `Library` class holds the data and enforces the rules.

```java
import java.util.*;

public class Library {
    private final Map<String, Book> books = new LinkedHashMap<>();
    private final Map<Integer, Member> members = new HashMap<>();
    private int nextMemberId = 1;

    public void addBook(Book book) throws LibraryException {
        if (books.containsKey(book.getIsbn()))
            throw new LibraryException("ISBN already exists: " + book.getIsbn());
        books.put(book.getIsbn(), book);
    }

    public Member addMember(String name) {
        Member m = new Member(nextMemberId++, name);
        members.put(m.getId(), m);
        return m;
    }

    public void issue(String isbn, int memberId) throws LibraryException {
        Book book = findBook(isbn);
        Member member = findMember(memberId);
        if (!book.isAvailable()) throw new LibraryException("Book is already issued");
        if (!member.canBorrow()) throw new LibraryException("Member has reached the limit");
        book.issueTo(memberId);
        member.getBorrowed().add(isbn);
    }

    public void giveBack(String isbn) throws LibraryException {
        Book book = findBook(isbn);
        if (book.isAvailable()) throw new LibraryException("Book was not issued");
        findMember(book.getIssuedTo()).getBorrowed().remove(isbn);
        book.markReturned();
    }

    public List<Book> search(String text) {
        String q = text.toLowerCase();
        return books.values().stream()
                .filter(b -> b.getTitle().toLowerCase().contains(q)
                          || b.getAuthor().toLowerCase().contains(q))
                .toList();
    }

    public List<Book> available() {
        return books.values().stream().filter(Book::isAvailable).toList();
    }

    public Collection<Book> allBooks() { return books.values(); }

    private Book findBook(String isbn) throws LibraryException {
        Book b = books.get(isbn);
        if (b == null) throw new LibraryException("No book with ISBN " + isbn);
        return b;
    }

    private Member findMember(int id) throws LibraryException {
        Member m = members.get(id);
        if (m == null) throw new LibraryException("No member with id " + id);
        return m;
    }
}
```

## Today's tasks
1. Type the `Library` class.
2. Test it in `main`: add 3 books and 2 members, issue a book, try to issue it again, and catch the exception.

=== The menu and testing ===
Today you'll connect everything with a menu.

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Library lib = new Library();
        Scanner sc = new Scanner(System.in);
        seed(lib);

        while (true) {
            System.out.println("\n1.All books 2.Available 3.Search 4.Issue 5.Return 6.Add member 0.Exit");
            System.out.print("Choose: ");
            String choice = sc.nextLine().trim();
            try {
                switch (choice) {
                    case "1" -> lib.allBooks().forEach(System.out::println);
                    case "2" -> lib.available().forEach(System.out::println);
                    case "3" -> {
                        System.out.print("Title or author: ");
                        lib.search(sc.nextLine()).forEach(System.out::println);
                    }
                    case "4" -> {
                        System.out.print("ISBN: ");
                        String isbn = sc.nextLine();
                        System.out.print("Member id: ");
                        lib.issue(isbn, Integer.parseInt(sc.nextLine()));
                        System.out.println("Issued!");
                    }
                    case "5" -> {
                        System.out.print("ISBN: ");
                        lib.giveBack(sc.nextLine());
                        System.out.println("Returned!");
                    }
                    case "6" -> {
                        System.out.print("Name: ");
                        System.out.println("Created " + lib.addMember(sc.nextLine()));
                    }
                    case "0" -> { System.out.println("Goodbye!"); return; }
                    default -> System.out.println("Invalid choice");
                }
            } catch (LibraryException e) {
                System.out.println("⚠ " + e.getMessage());
            } catch (NumberFormatException e) {
                System.out.println("⚠ Please enter a number");
            }
        }
    }

    static void seed(Library lib) {
        try {
            lib.addBook(new Book("B1", "Clean Code", "Robert Martin", Category.TECH));
            lib.addBook(new Book("B2", "A Brief History of Time", "Stephen Hawking", Category.SCIENCE));
            lib.addBook(new Book("B3", "The Guide", "R. K. Narayan", Category.FICTION));
            lib.addMember("Asha");
            lib.addMember("Ravi");
        } catch (LibraryException ignored) { }
    }
}
```

## Test plan
Run each case and tick it off:
- Issue an available book: it succeeds.
- Issue the same book again: you get the "already issued" error.
- Issue a fourth book to one member: you get the "reached the limit" error.
- Return a book that isn't issued: you get an error.
- Type letters for the member id: you get "Please enter a number".
- Search for "time": it finds the Hawking book.

=== Review and next steps ===
## Saving the data (an extension task)
Add `save()` and `load()` methods to `Library` that write the books as CSV lines with `Files.write`:

```java
public void save(Path file) throws IOException {
    List<String> lines = books.values().stream()
        .map(b -> String.join(",", b.getIsbn(), b.getTitle(), b.getAuthor(),
                b.getCategory().name(), String.valueOf(b.getIssuedTo())))
        .toList();
    Files.write(file, lines);
}
```

## Course review
You've learned:
- **Basics:** variables, types, operators, strings, Scanner and Math
- **Control flow:** if, switch and loops
- **Arrays and methods:** overloading and recursion
- **OOP:** classes, encapsulation, inheritance, polymorphism, abstract classes and interfaces
- **Robust code:** enums, exceptions and custom exceptions
- **Collections:** List, Map and Set, plus sorting
- **Modern Java:** generics, lambdas, streams, file I/O and threads

## More ideas for your library system
1. Fines for late returns, using `LocalDate`.
2. A report: the most borrowed books, using streams.
3. Replace the menu with a web API using Spring Boot.

## What to learn next
- **Spring Boot**, for web backends
- **JDBC and JPA/Hibernate**, for databases (take the SQL course on this platform)
- **JUnit**, for testing your code
- **Data structures and algorithms**, for interviews

> 🎉 Congratulations on completing Java Programming! Take the final exam from the course page to earn your certificate.
