=== What is a database? ===
Welcome to SQL & Database Design! This course runs for **5 weeks**, at about **one hour a day, five days a week**.

## What is a database?
A **database** is an organised collection of data, stored so that it is easy to find, update and protect. Banks, schools, shops and apps all rely on databases.

## Relational databases
Most business data lives in **relational databases**, which store data in **tables**:

```text
students
+----+-------+-----+----------+
| id | name  | age | city     |
+----+-------+-----+----------+
|  1 | Asha  |  21 | Chennai  |
|  2 | Ravi  |  23 | Madurai  |
+----+-------+-----+----------+
```

- A **table** holds one kind of thing, such as students.
- A **row** (or record) is one item, such as one student.
- A **column** (or field) is one property, such as age.

## What is SQL?
**SQL** (Structured Query Language) is the language you use to talk to relational databases. You use it to create tables, add data and ask questions about the data.

Popular databases: **MySQL**, **PostgreSQL**, **SQLite**, **SQL Server**, **Oracle**.

## Setting up
The easiest way to start:
- **SQLite** with *DB Browser for SQLite* (free, and needs no server), or
- **PostgreSQL** with *pgAdmin*, or **MySQL** with *MySQL Workbench*

> Most SQL is the same in every database. We'll point out the differences as they come up.

## Practice
1. Install DB Browser for SQLite, or another database tool.
2. Create a new database file called `school.db`.
3. List 3 apps you use, and the tables you think their databases might have.

=== Creating tables and data types ===
`CREATE TABLE` defines a table's columns and their types.

```sql
CREATE TABLE students (
    id INTEGER PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    email VARCHAR(100) UNIQUE,
    age INTEGER,
    city VARCHAR(50) DEFAULT 'Chennai',
    joined DATE
);
```

## Common data types
- `INTEGER` / `INT`: whole numbers
- `DECIMAL(10,2)`: exact decimal numbers, such as prices
- `VARCHAR(n)`: text of up to n characters
- `TEXT`: long text
- `DATE`, `TIME`, `TIMESTAMP`: dates and times
- `BOOLEAN`: true or false

## Constraints (rules for the data)
- `PRIMARY KEY`: a unique id for each row
- `NOT NULL`: the value is required
- `UNIQUE`: no duplicates are allowed
- `DEFAULT`: the value used when none is given
- `CHECK`: a custom rule, for example `CHECK (age >= 16)`

## Changing and removing tables
```sql
ALTER TABLE students ADD COLUMN phone VARCHAR(15);
DROP TABLE old_table;
```

> `DROP TABLE` deletes the table **and all its data** for good.

## Practice
1. Create a `courses` table with an id, a title, a level and a number of weeks.
2. Add a `CHECK` so that `weeks` must be greater than 0.
3. Add a `price DECIMAL(8,2)` column with `ALTER TABLE`.

=== INSERT ===
`INSERT INTO` adds rows to a table.

```sql
INSERT INTO students (id, name, email, age, city, joined)
VALUES (1, 'Asha', 'asha@mail.com', 21, 'Chennai', '2026-06-01');
```

## Several rows at once
```sql
INSERT INTO students (id, name, email, age, city, joined) VALUES
    (2, 'Ravi',  'ravi@mail.com',  23, 'Madurai',    '2026-06-03'),
    (3, 'Meena', 'meena@mail.com', 19, 'Coimbatore', '2026-06-05'),
    (4, 'Kiran', 'kiran@mail.com', 22, 'Chennai',    '2026-06-10');
```

## Leaving out columns
Columns you don't list get their `DEFAULT` value, or `NULL`:

```sql
INSERT INTO students (id, name) VALUES (5, 'Divya');
```

## Text and dates
- Text and dates go in **single quotes**: `'Asha'`, `'2026-06-01'`.
- Write dates as `YYYY-MM-DD`.

## Errors you may see
- Inserting a duplicate `PRIMARY KEY` or `UNIQUE` value fails.
- Leaving out a `NOT NULL` column that has no default fails.

## Practice
1. Insert 6 students into your table.
2. Insert 4 courses into your `courses` table.
3. Try to insert a duplicate email address and read the error.

=== SELECT ===
`SELECT` reads data, and it's the command you'll use most.

```sql
SELECT * FROM students;              -- every column
SELECT name, city FROM students;     -- chosen columns
```

```output
name  | city
------+-----------
Asha  | Chennai
Ravi  | Madurai
Meena | Coimbatore
Kiran | Chennai
```

## Calculated columns
```sql
SELECT name, age, age + 1 AS next_year_age FROM students;
SELECT title, price, price * 1.18 AS price_with_gst FROM courses;
```

`AS` gives a column a readable name, called an **alias**.

## Joining text
```sql
SELECT name || ' from ' || city AS intro FROM students;      -- SQLite / PostgreSQL
SELECT CONCAT(name, ' from ', city) AS intro FROM students;  -- MySQL
```

## Text functions
```sql
SELECT UPPER(name), LENGTH(name) FROM students;
```

## Practice
1. Select every column of the `courses` table.
2. Select each student's name and email only.
3. Show each course price with 18% GST added, as `final_price`.

=== WHERE ===
`WHERE` filters rows, so only the rows that match the condition are returned.

```sql
SELECT * FROM students WHERE city = 'Chennai';
SELECT name, age FROM students WHERE age >= 21;
SELECT * FROM courses WHERE level <> 'Advanced';
```

## Comparison operators
- `=` equal
- `<>` or `!=` not equal
- `>`, `<`, `>=`, `<=`

## Text is matched exactly
```sql
WHERE name = 'asha'   -- may not match 'Asha' (it depends on the database)
WHERE LOWER(name) = 'asha'
```

## Filtering dates
```sql
SELECT * FROM students WHERE joined >= '2026-06-05';
```

## WHERE with UPDATE and DELETE
You'll use `WHERE` next week with `UPDATE` and `DELETE`, where it decides *which* rows change.

## Practice
1. Find all the students from Chennai.
2. Find the courses that last more than 6 weeks.
3. Find the students who joined before 2026-06-05.

## Week 1 checklist
- I understand tables, rows and columns.
- I can create tables with data types and constraints.
- I can insert data, and read it with `SELECT` and `WHERE`.
