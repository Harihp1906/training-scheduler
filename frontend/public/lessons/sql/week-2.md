=== AND, OR and NOT ===
Combine conditions in a `WHERE` clause.

```sql
-- both must be true
SELECT * FROM students WHERE city = 'Chennai' AND age >= 21;

-- at least one must be true
SELECT * FROM students WHERE city = 'Chennai' OR city = 'Madurai';

-- reverse a condition
SELECT * FROM students WHERE NOT city = 'Chennai';
```

## Use brackets to be clear
`AND` is checked before `OR`, so add brackets to say exactly what you mean:

```sql
SELECT * FROM students
WHERE (city = 'Chennai' OR city = 'Madurai')
  AND age < 22;
```

Without the brackets, this would mean "Chennai students of any age, **or** Madurai students under 22".

## Practice
1. Find the Beginner courses that are shorter than 6 weeks.
2. Find the students who are under 20 or over 22.
3. Find the courses that are **not** Beginner level.

=== IN, BETWEEN and LIKE ===
## IN: matches any value in a list
```sql
SELECT * FROM students WHERE city IN ('Chennai', 'Coimbatore');
SELECT * FROM courses WHERE level NOT IN ('Advanced');
```

## BETWEEN: a range that includes both ends
```sql
SELECT * FROM students WHERE age BETWEEN 20 AND 22;
SELECT * FROM students WHERE joined BETWEEN '2026-06-01' AND '2026-06-07';
```

## LIKE: patterns in text
- `%` matches any number of characters
- `_` matches exactly one character

```sql
SELECT * FROM students WHERE name LIKE 'A%';       -- starts with A
SELECT * FROM students WHERE email LIKE '%@gmail.com';
SELECT * FROM students WHERE name LIKE '%ee%';     -- contains "ee"
SELECT * FROM students WHERE name LIKE '_a%';      -- second letter is a
```

> `LIKE` is case-insensitive in SQLite and MySQL, but case-sensitive in PostgreSQL. PostgreSQL has `ILIKE` for case-insensitive matching.

## Practice
1. Find the students whose name ends in "a".
2. Find the courses that last 5 to 8 weeks.
3. Find the students from any of three cities, using `IN`.

=== ORDER BY and LIMIT ===
## Sorting
```sql
SELECT name, age FROM students ORDER BY age;            -- ascending (the default)
SELECT name, age FROM students ORDER BY age DESC;       -- descending
SELECT * FROM students ORDER BY city, name;             -- by city, then by name
```

## Limiting the rows
```sql
SELECT name, age FROM students ORDER BY age DESC LIMIT 3;   -- the 3 oldest students
```

## Paging through results
```sql
-- page 2, with 5 rows per page
SELECT * FROM students ORDER BY id LIMIT 5 OFFSET 5;
```

> SQL Server uses `SELECT TOP 3 ...` or `OFFSET ... FETCH` instead of `LIMIT`.

## The order of clauses
```sql
SELECT columns
FROM table
WHERE condition
ORDER BY column
LIMIT n;
```

## Practice
1. List the courses from longest to shortest.
2. Show the 2 students who joined most recently.
3. List the students alphabetically within each city.

=== UPDATE and DELETE ===
## UPDATE: change existing rows
```sql
UPDATE students
SET city = 'Bengaluru', age = 22
WHERE id = 1;
```

## DELETE: remove rows
```sql
DELETE FROM students WHERE id = 5;
```

> **Always** include `WHERE`. Without it, **every row** in the table is updated or deleted.

## A safe habit
Run a `SELECT` with the same `WHERE` first, and check which rows it returns:

```sql
SELECT * FROM students WHERE city = 'Madurai';
-- if those rows look right:
DELETE FROM students WHERE city = 'Madurai';
```

## Updating based on the current value
```sql
UPDATE courses SET price = price * 1.10 WHERE level = 'Beginner';
```

## Deleting everything (be careful!)
```sql
DELETE FROM logs;       -- removes every row, but keeps the table
```

## Practice
1. Change one student's email address.
2. Raise the price of every Advanced course by 5%.
3. Delete one course by its id, after checking it with `SELECT` first.

=== NULL values ===
`NULL` means "no value" or "unknown". It is **not** the same as `0` or an empty string `''`.

## Checking for NULL
You can't use `=` with NULL. Use `IS NULL`:

```sql
SELECT * FROM students WHERE phone IS NULL;
SELECT * FROM students WHERE phone IS NOT NULL;
```

```sql
WHERE phone = NULL   -- always matches nothing!
```

## NULL in calculations
Any calculation that involves NULL gives NULL: `5 + NULL` is `NULL`.

## Replacing NULL with a value
```sql
SELECT name, COALESCE(phone, 'Not given') AS phone FROM students;
```

`COALESCE` returns the first value that isn't NULL.

## Stopping NULLs from getting in
Use `NOT NULL` when you create the table, for columns that must always have a value.

## Practice
1. Find the students who have no phone number.
2. Show every student's city, displaying "Unknown" when it's missing.
3. Insert a course with no price, then find it with `IS NULL`.

## Week 2 checklist
- I can combine conditions with `AND`, `OR` and `NOT`.
- I can use `IN`, `BETWEEN` and `LIKE`.
- I can sort and limit results.
- I can update and delete rows safely, and handle NULL.
