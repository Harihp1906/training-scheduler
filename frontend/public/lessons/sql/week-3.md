=== Aggregate functions ===
**Aggregate functions** calculate a single value from many rows.

```sql
SELECT COUNT(*) FROM students;                    -- number of rows
SELECT COUNT(phone) FROM students;                -- counts only the values that aren't NULL
SELECT SUM(price) FROM courses;
SELECT AVG(age) FROM students;
SELECT MIN(age), MAX(age) FROM students;
```

## With WHERE
```sql
SELECT COUNT(*) AS chennai_students
FROM students
WHERE city = 'Chennai';
```

## Rounding
```sql
SELECT ROUND(AVG(price), 2) AS avg_price FROM courses;
```

## Counting distinct values
```sql
SELECT COUNT(DISTINCT city) AS cities FROM students;
```

## Practice
1. Count the courses.
2. Find the average, the lowest and the highest course price.
3. Count how many students come from Chennai.

=== GROUP BY ===
`GROUP BY` calculates an aggregate **separately for each group**.

```sql
SELECT city, COUNT(*) AS students
FROM students
GROUP BY city;
```

```output
city       | students
-----------+---------
Chennai    | 2
Coimbatore | 1
Madurai    | 1
```

## Several aggregates
```sql
SELECT level,
       COUNT(*) AS courses,
       AVG(weeks) AS avg_weeks,
       MAX(price) AS top_price
FROM courses
GROUP BY level
ORDER BY courses DESC;
```

## The rule
Every column in `SELECT` must be either **in the `GROUP BY`** or **inside an aggregate function**.

```sql
SELECT city, name, COUNT(*) FROM students GROUP BY city;   -- wrong: which name should it show?
```

## Grouping by more than one column
```sql
SELECT city, age, COUNT(*) FROM students GROUP BY city, age;
```

## Practice
1. Count the students in each city.
2. Find the average price for each course level.
3. Count the students who joined on each date.

=== HAVING ===
`WHERE` filters **rows before** grouping. `HAVING` filters **groups after** grouping.

```sql
SELECT city, COUNT(*) AS students
FROM students
GROUP BY city
HAVING COUNT(*) >= 2;
```

## WHERE and HAVING together
```sql
SELECT level, AVG(price) AS avg_price
FROM courses
WHERE weeks >= 5              -- first, keep only the courses that last 5 weeks or more
GROUP BY level
HAVING AVG(price) > 3000      -- then keep only the groups with a high average
ORDER BY avg_price DESC;
```

## The full order of a query
```sql
SELECT ...
FROM ...
WHERE ...
GROUP BY ...
HAVING ...
ORDER BY ...
LIMIT ...;
```

## Practice
1. Show the cities that have more than one student.
2. Show the course levels whose average length is above 6 weeks.
3. Show the joining dates on which more than one student joined.

=== Aliases and DISTINCT ===
## Column aliases
```sql
SELECT name AS student_name, age AS years FROM students;
SELECT COUNT(*) AS total FROM students;
```

## Table aliases
These make queries shorter, which really helps with joins next week:

```sql
SELECT s.name, s.city FROM students AS s WHERE s.age > 20;
SELECT s.name FROM students s;   -- AS is optional for tables
```

## DISTINCT: remove duplicate rows
```sql
SELECT DISTINCT city FROM students;
SELECT DISTINCT level, weeks FROM courses;   -- unique combinations
```

## CASE: if/else inside SQL
```sql
SELECT name, age,
       CASE
           WHEN age < 20 THEN 'Teen'
           WHEN age < 23 THEN 'Young adult'
           ELSE 'Adult'
       END AS age_group
FROM students;
```

## CASE with aggregates
```sql
SELECT
    COUNT(CASE WHEN city = 'Chennai' THEN 1 END) AS chennai,
    COUNT(CASE WHEN city <> 'Chennai' THEN 1 END) AS others
FROM students;
```

## Practice
1. List the unique course levels.
2. Label each course "Short" (5 weeks or fewer), "Medium" (up to 8) or "Long".
3. Count the Beginner and the other courses in a single query, using `CASE`.

=== Week 3 practice: sales report ===
This week's project uses aggregates, `GROUP BY`, `HAVING` and `CASE`.

## Set up the data
```sql
CREATE TABLE sales (
    id INTEGER PRIMARY KEY,
    product VARCHAR(50),
    category VARCHAR(30),
    qty INTEGER,
    price DECIMAL(8,2),
    sale_date DATE
);

INSERT INTO sales VALUES
 (1, 'Notebook', 'Stationery', 10, 40, '2026-11-01'),
 (2, 'Pen', 'Stationery', 25, 10, '2026-11-01'),
 (3, 'Headphones', 'Electronics', 2, 1500, '2026-11-02'),
 (4, 'Mouse', 'Electronics', 3, 450, '2026-11-02'),
 (5, 'Notebook', 'Stationery', 6, 40, '2026-11-03'),
 (6, 'Charger', 'Electronics', 4, 700, '2026-11-03'),
 (7, 'Backpack', 'Bags', 1, 1200, '2026-11-04');
```

## Answer these questions with SQL
1. The total revenue (`qty * price`) across all sales.
2. The revenue by category, highest first.
3. The number of units sold per product.
4. The categories with revenue above 3000.
5. The best-selling day.
6. Each sale labelled "Big" (revenue of 1000 or more) or "Small".

## Sample answers
```sql
-- 1
SELECT SUM(qty * price) AS revenue FROM sales;

-- 2
SELECT category, SUM(qty * price) AS revenue
FROM sales GROUP BY category ORDER BY revenue DESC;

-- 4
SELECT category, SUM(qty * price) AS revenue
FROM sales GROUP BY category HAVING SUM(qty * price) > 3000;

-- 5
SELECT sale_date, SUM(qty * price) AS revenue
FROM sales GROUP BY sale_date ORDER BY revenue DESC LIMIT 1;

-- 6
SELECT product, qty * price AS revenue,
       CASE WHEN qty * price >= 1000 THEN 'Big' ELSE 'Small' END AS size
FROM sales;
```

## Week 3 checklist
- I can use `COUNT`, `SUM`, `AVG`, `MIN` and `MAX`.
- I can group rows with `GROUP BY`, and filter the groups with `HAVING`.
- I can use aliases, `DISTINCT` and `CASE`.
