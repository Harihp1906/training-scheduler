=== Constraints ===
**Constraints** are rules that keep bad data out of the database.

```sql
CREATE TABLE members (
    id INTEGER PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    age INTEGER CHECK (age >= 12),
    plan VARCHAR(10) DEFAULT 'basic' CHECK (plan IN ('basic', 'premium')),
    joined DATE DEFAULT CURRENT_DATE
);
```

## Summary
- `PRIMARY KEY`: unique, and never NULL
- `FOREIGN KEY` / `REFERENCES`: the value must exist in the other table
- `NOT NULL`: the value is required
- `UNIQUE`: no duplicates
- `CHECK`: a custom rule
- `DEFAULT`: the value used when none is given

## What happens on delete
```sql
CREATE TABLE loans (
    id INTEGER PRIMARY KEY,
    member_id INTEGER REFERENCES members(id) ON DELETE CASCADE
);
```

- `ON DELETE CASCADE`: deleting a member also deletes their loans.
- `ON DELETE SET NULL`: keeps the loans, but sets `member_id` to NULL.
- With neither (the default), you can't delete a member who still has loans.

## Composite keys
A key made of two columns:

```sql
CREATE TABLE course_tags (
    course_id INTEGER,
    tag VARCHAR(30),
    PRIMARY KEY (course_id, tag)
);
```

## Practice
1. Create a `members` table with every kind of constraint shown above.
2. Try inserting rows that break each constraint, and read the errors.
3. Create a `loans` table with `ON DELETE CASCADE`, and test it.

=== Normalisation ===
**Normalisation** organises tables so that each fact is stored **only once**. That avoids duplicated data and update mistakes.

## The problem
```text
student | phone      | course | teacher   | teacher_phone
--------+------------+--------+-----------+--------------
Asha    | 9876500001 | Python | Mr. Kumar | 9000000001
Asha    | 9876500001 | SQL    | Mr. Kumar | 9000000001
Ravi    | 9876500002 | Python | Mr. Kumar | 9000000001
```

- Asha's phone number is stored twice. If she changes it, every row must be updated.
- Mr. Kumar's phone number is repeated in every row.
- You can't add a new teacher until they have at least one student.

## The normal forms (simplified)
1. **1NF:** each cell holds one value, and there are no repeating groups like `course1, course2, course3`.
2. **2NF:** every column depends on the *whole* primary key.
3. **3NF:** columns depend *only* on the key, not on other columns. For example, `teacher_phone` depends on `teacher`, so it belongs in a teachers table.

## The fix
```text
students(id, name, phone)
teachers(id, name, phone)
courses(id, title, teacher_id → teachers)
enrollments(student_id → students, course_id → courses)
```

Each fact now lives in exactly one place, and joins bring the data back together when you need it.

> Reporting databases sometimes **denormalise** on purpose, repeating data so that reads are faster.

## Practice
1. Normalise this table: `orders(order_id, customer_name, customer_city, product1, product2, product3)`.
2. Draw your normalised tables and their keys.
3. Write the `CREATE TABLE` statements for your design.

=== Indexes ===
An **index** helps the database find rows quickly, like the index at the back of a book.

```sql
CREATE INDEX idx_students_city ON students(city);
CREATE UNIQUE INDEX idx_students_email ON students(email);
```

Now this query can jump straight to the matching rows instead of reading the whole table:

```sql
SELECT * FROM students WHERE city = 'Chennai';
```

## When to add an index
- Columns you use often in `WHERE`, `JOIN ... ON` or `ORDER BY`
- Foreign key columns, such as `enrollments.student_id`
- Primary keys are indexed automatically.

## The trade-off
- ✅ Reads become much faster.
- ❌ Inserts and updates become a little slower, because the index must be updated too.
- ❌ Indexes use extra disk space.

So don't index every column. Index the ones your queries actually search.

## Multi-column indexes
```sql
CREATE INDEX idx_enroll_student_course ON enrollments(student_id, course_id);
```

The column order matters: this index helps queries on `student_id` alone, but not on `course_id` alone.

## Checking a query
```sql
EXPLAIN QUERY PLAN SELECT * FROM students WHERE city = 'Chennai';   -- SQLite
EXPLAIN SELECT * FROM students WHERE city = 'Chennai';              -- MySQL / PostgreSQL
```

## Removing an index
```sql
DROP INDEX idx_students_city;
```

## Practice
1. Add indexes on the foreign keys in `enrollments`.
2. Compare `EXPLAIN` output before and after adding an index.
3. Name two columns in your database that should **not** be indexed, and say why.

=== Views and transactions ===
## Views
A **view** is a saved query that you can use like a table:

```sql
CREATE VIEW report_card AS
SELECT s.name, c.title, e.score
FROM enrollments e
JOIN students s ON s.id = e.student_id
JOIN courses c ON c.id = e.course_id;

SELECT * FROM report_card WHERE score > 80;
```

Views make complex queries reusable, and they can hide columns that some users shouldn't see.

```sql
DROP VIEW report_card;
```

## Transactions
A **transaction** groups several changes into one unit: **either all of them happen, or none do**.

```sql
BEGIN;

UPDATE accounts SET balance = balance - 500 WHERE id = 1;
UPDATE accounts SET balance = balance + 500 WHERE id = 2;

COMMIT;     -- save both changes
```

If something goes wrong part of the way through:

```sql
ROLLBACK;   -- undo every change since BEGIN
```

## ACID
Transactions guarantee four things:
- **Atomicity:** all of the changes happen, or none do.
- **Consistency:** the constraints always hold.
- **Isolation:** transactions running at the same time don't see each other's half-finished work.
- **Durability:** once a change is committed, it survives a crash.

## Practice
1. Create a view of course averages, and query it.
2. Do a money transfer between two accounts inside a transaction.
3. Start a transaction, delete some rows, then `ROLLBACK` and check that the rows are back.

=== Final project: library database ===
Congratulations on reaching the final day! Design and query a complete **library database**.

## 1. Create the tables
```sql
CREATE TABLE authors (
    id INTEGER PRIMARY KEY,
    name VARCHAR(80) NOT NULL
);

CREATE TABLE books (
    id INTEGER PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    author_id INTEGER NOT NULL REFERENCES authors(id),
    category VARCHAR(30),
    copies INTEGER NOT NULL DEFAULT 1 CHECK (copies >= 0)
);

CREATE TABLE members (
    id INTEGER PRIMARY KEY,
    name VARCHAR(80) NOT NULL,
    email VARCHAR(100) UNIQUE
);

CREATE TABLE loans (
    id INTEGER PRIMARY KEY,
    book_id INTEGER NOT NULL REFERENCES books(id),
    member_id INTEGER NOT NULL REFERENCES members(id),
    loan_date DATE NOT NULL,
    return_date DATE
);

CREATE INDEX idx_loans_member ON loans(member_id);
CREATE INDEX idx_loans_book ON loans(book_id);
```

## 2. Add sample data
Insert at least 4 authors, 8 books, 5 members and 10 loans. Leave some `return_date` values as NULL, for books that are still out.

## 3. Answer these questions with SQL
1. Every book with its author's name.
2. The books that are currently on loan (`return_date IS NULL`).
3. How many loans each member has made, including members with none.
4. The 3 most borrowed books.
5. The members who have never borrowed a book.
6. The number of books in each category, for categories with more than one book.
7. A view called `active_loans`, showing the member, the book and the loan date.
8. Issuing a book inside a transaction: insert the loan **and** reduce `copies` by 1.

## Sample answers
```sql
-- 4
SELECT b.title, COUNT(l.id) AS times_borrowed
FROM books b
JOIN loans l ON l.book_id = b.id
GROUP BY b.title
ORDER BY times_borrowed DESC
LIMIT 3;

-- 5
SELECT m.name
FROM members m
LEFT JOIN loans l ON l.member_id = m.id
WHERE l.id IS NULL;

-- 8
BEGIN;
INSERT INTO loans (book_id, member_id, loan_date) VALUES (2, 3, '2026-12-22');
UPDATE books SET copies = copies - 1 WHERE id = 2;
COMMIT;
```

## 🎉 Course complete!
You can now create databases, insert and change data, write queries with filters, aggregates, joins and subqueries, and design normalised tables with constraints, indexes, views and transactions.

## What next?
- Connect SQL to code: the Java or Python courses on this platform
- **Window functions** (`ROW_NUMBER`, `RANK`), for advanced reports
- Practise on public datasets and online SQL challenges

> Take the final exam from the course page to earn your certificate.
