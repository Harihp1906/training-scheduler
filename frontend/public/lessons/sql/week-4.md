=== Keys and relationships ===
Real databases split data across several tables and connect them with **keys**.

- **Primary key (PK):** uniquely identifies each row in its own table.
- **Foreign key (FK):** a column that refers to the primary key of **another** table.

```sql
CREATE TABLE courses (
    id INTEGER PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    level VARCHAR(20)
);

CREATE TABLE enrollments (
    id INTEGER PRIMARY KEY,
    student_id INTEGER NOT NULL REFERENCES students(id),
    course_id INTEGER NOT NULL REFERENCES courses(id),
    enrolled_on DATE,
    score INTEGER
);
```

## Kinds of relationship
- **One-to-one:** a student has one profile.
- **One-to-many:** a teacher teaches many batches.
- **Many-to-many:** a student takes many courses, and a course has many students. This needs a **linking table**, such as `enrollments`.

## Why use foreign keys?
They stop bad data from getting in, such as an enrollment for a student who doesn't exist. This is called **referential integrity**.

> In SQLite, run `PRAGMA foreign_keys = ON;` to turn on foreign key checks.

## Sample data for this week
```sql
INSERT INTO courses VALUES (1,'Python','Beginner'),(2,'Java','Intermediate'),(3,'SQL','Beginner');
INSERT INTO enrollments VALUES
 (1,1,1,'2026-07-01',91),(2,1,3,'2026-07-02',88),
 (3,2,2,'2026-07-03',84),(4,3,1,'2026-07-03',77);
```

## Practice
1. Create the `courses` and `enrollments` tables, and insert the sample data.
2. Try to insert an enrollment with `student_id = 99` (with foreign keys turned on).
3. Draw the three tables and the lines that connect them.

=== INNER JOIN ===
A **JOIN** combines rows from two tables using a related column. `INNER JOIN` returns only the rows that **match in both** tables.

```sql
SELECT s.name, c.title, e.score
FROM enrollments e
INNER JOIN students s ON s.id = e.student_id
INNER JOIN courses  c ON c.id = e.course_id
ORDER BY s.name;
```

```output
name  | title  | score
------+--------+------
Asha  | Python | 91
Asha  | SQL    | 88
Meena | Python | 77
Ravi  | Java   | 84
```

## How to read it
1. Start with `enrollments`.
2. For each enrollment, find the student whose `id` equals `student_id`.
3. Then find the course whose `id` equals `course_id`.

## Joins with WHERE and GROUP BY
```sql
-- the students in Python
SELECT s.name
FROM enrollments e
JOIN students s ON s.id = e.student_id
JOIN courses c ON c.id = e.course_id
WHERE c.title = 'Python';

-- the average score per course
SELECT c.title, ROUND(AVG(e.score), 1) AS avg_score, COUNT(*) AS students
FROM enrollments e
JOIN courses c ON c.id = e.course_id
GROUP BY c.title;
```

`JOIN` on its own means `INNER JOIN`.

## Practice
1. List every enrollment with the student's name and the course title.
2. Find the students enrolled in Java.
3. Count the courses each student is enrolled in.

=== LEFT and RIGHT JOIN ===
## LEFT JOIN
`LEFT JOIN` returns **every row from the left table**, plus the matches from the right table. Where there's no match, the right side is `NULL`.

```sql
SELECT s.name, e.course_id
FROM students s
LEFT JOIN enrollments e ON e.student_id = s.id;
```

```output
name  | course_id
------+----------
Asha  | 1
Asha  | 3
Ravi  | 2
Meena | 1
Kiran | NULL
```

## Finding the rows with no match
A very useful pattern:

```sql
-- the students who aren't enrolled in anything
SELECT s.name
FROM students s
LEFT JOIN enrollments e ON e.student_id = s.id
WHERE e.id IS NULL;

-- the courses nobody has taken
SELECT c.title
FROM courses c
LEFT JOIN enrollments e ON e.course_id = c.id
WHERE e.id IS NULL;
```

## RIGHT and FULL JOIN
- `RIGHT JOIN`: every row from the right table. You can usually write it as a LEFT JOIN with the tables swapped.
- `FULL OUTER JOIN`: every row from both tables. (Not supported in MySQL or older SQLite versions.)

## Counting, including zeros
```sql
SELECT c.title, COUNT(e.id) AS enrolled
FROM courses c
LEFT JOIN enrollments e ON e.course_id = c.id
GROUP BY c.title;
```

`COUNT(e.id)` counts 0 for the courses with no students. `COUNT(*)` would count 1.

## Practice
1. List every student and the number of courses they take, including 0.
2. Find the courses with no enrollments.
3. Explain in words how INNER JOIN and LEFT JOIN differ.

=== Subqueries ===
A **subquery** is a query inside another query.

## In WHERE
```sql
-- the students older than the average age
SELECT name, age FROM students
WHERE age > (SELECT AVG(age) FROM students);
```

## With IN
```sql
-- the students enrolled in Python
SELECT name FROM students
WHERE id IN (
    SELECT e.student_id
    FROM enrollments e
    JOIN courses c ON c.id = e.course_id
    WHERE c.title = 'Python'
);
```

## With EXISTS
```sql
-- the students who have at least one enrollment
SELECT name FROM students s
WHERE EXISTS (SELECT 1 FROM enrollments e WHERE e.student_id = s.id);
```

## In FROM (a derived table)
```sql
SELECT AVG(course_count) AS avg_courses_per_student
FROM (
    SELECT student_id, COUNT(*) AS course_count
    FROM enrollments
    GROUP BY student_id
) AS t;
```

## WITH (common table expressions)
A CTE gives a subquery a name, which makes long queries much easier to read:

```sql
WITH course_stats AS (
    SELECT course_id, AVG(score) AS avg_score
    FROM enrollments
    GROUP BY course_id
)
SELECT c.title, cs.avg_score
FROM course_stats cs
JOIN courses c ON c.id = cs.course_id
WHERE cs.avg_score > 80;
```

## Practice
1. Find the enrollments whose score is above the overall average.
2. Find the students who are **not** enrolled in Python, using `NOT IN`.
3. Rewrite one of your subqueries as a `WITH` query.

=== Week 4 practice: school database queries ===
This week's project uses joins, aggregates and subqueries together on a school database.

## Add a teachers table
```sql
CREATE TABLE teachers (
    id INTEGER PRIMARY KEY,
    name VARCHAR(50)
);
ALTER TABLE courses ADD COLUMN teacher_id INTEGER REFERENCES teachers(id);

INSERT INTO teachers VALUES (1, 'Mr. Kumar'), (2, 'Ms. Priya');
UPDATE courses SET teacher_id = 1 WHERE id IN (1, 3);
UPDATE courses SET teacher_id = 2 WHERE id = 2;
```

## Answer these questions with SQL
1. Every course with its teacher's name.
2. Each teacher and the number of students they teach.
3. The top scorer in each course.
4. The students enrolled in more than one course.
5. The teachers whose students' average score is above 80.
6. A report card: student, course, score and grade (A for 90 and above, B for 75 and above, otherwise C).

## Sample answers
```sql
-- 2
SELECT t.name, COUNT(e.id) AS students
FROM teachers t
LEFT JOIN courses c ON c.teacher_id = t.id
LEFT JOIN enrollments e ON e.course_id = c.id
GROUP BY t.name;

-- 3
SELECT c.title, s.name, e.score
FROM enrollments e
JOIN students s ON s.id = e.student_id
JOIN courses c ON c.id = e.course_id
WHERE e.score = (SELECT MAX(score) FROM enrollments WHERE course_id = e.course_id);

-- 4
SELECT s.name, COUNT(*) AS courses
FROM enrollments e JOIN students s ON s.id = e.student_id
GROUP BY s.name HAVING COUNT(*) > 1;

-- 6
SELECT s.name, c.title, e.score,
       CASE WHEN e.score >= 90 THEN 'A' WHEN e.score >= 75 THEN 'B' ELSE 'C' END AS grade
FROM enrollments e
JOIN students s ON s.id = e.student_id
JOIN courses c ON c.id = e.course_id;
```

## Week 4 checklist
- I understand primary and foreign keys and the kinds of relationship.
- I can write INNER and LEFT joins across several tables.
- I can use subqueries and `WITH`.
