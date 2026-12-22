=== Missing data ===
Real datasets almost always have missing values. Pandas shows them as `NaN` (not a number) or `None`.

```python
import pandas as pd
import numpy as np

df = pd.DataFrame({
    "name": ["Asha", "Ravi", "Meena", "Kiran", None],
    "age": [21, np.nan, 19, 22, 20],
    "city": ["Chennai", "Madurai", None, "Chennai", "Salem"],
    "score": [91, 84, np.nan, 88, 69],
})
```

## Finding the missing values
```python
df.isnull().sum()          # a count for each column
df.isnull().mean() * 100   # the percentage missing
df[df["age"].isnull()]     # the rows with a missing age
```

## Option 1: remove them
```python
df.dropna()                       # drop any row with a missing value
df.dropna(subset=["name"])        # only where the name is missing
df.dropna(thresh=3)               # keep the rows with at least 3 values
```

## Option 2: fill them in
```python
df["age"] = df["age"].fillna(df["age"].median())
df["city"] = df["city"].fillna("Unknown")
df["score"] = df["score"].fillna(df["score"].mean())
```

For time series, `ffill()` copies forward the previous value.

## Which should I choose?
- Only a few rows are missing, and the data is big: dropping is fine.
- Numbers: fill with the median, which is robust to outliers.
- Categories: fill with "Unknown" or the most common value.
- Always ask **why** the data is missing. That can be a finding in itself!

## Practice
1. Calculate the percentage of missing values in each column.
2. Fill the missing numbers with the median and the missing text with "Unknown".
3. Compare the averages before and after filling.

=== Duplicates and data types ===
## Duplicates
```python
df.duplicated().sum()                       # the number of fully duplicated rows
df[df.duplicated(keep=False)]               # show them
df = df.drop_duplicates()
df = df.drop_duplicates(subset=["email"])   # rows that share an email address
```

## Checking the types
```python
df.dtypes
```

Numbers stored as text are a very common problem:

```python
df["price"] = df["price"].str.replace("₹", "").str.replace(",", "")
df["price"] = pd.to_numeric(df["price"], errors="coerce")   # anything invalid becomes NaN
```

## Dates
```python
df["joined"] = pd.to_datetime(df["joined"], format="%d-%m-%Y", errors="coerce")
```

## Categories
```python
df["level"] = df["level"].astype("category")   # saves memory, and makes the values clear
```

## Integers and booleans
```python
df["age"] = df["age"].astype("Int64")    # an integer type that allows missing values
df["active"] = df["active"].map({"yes": True, "no": False})
```

## Practice
1. Create a DataFrame with 2 duplicate rows, find them and remove them.
2. Clean a price column like `["₹1,200", "₹850", "n/a"]` into numbers.
3. Convert a column of text dates into real dates, and pull out the year.

=== Transforming columns ===
## Making new columns
```python
df["total"] = df["qty"] * df["price"]
df["name_upper"] = df["name"].str.upper()
```

## map: replace values using a dictionary
```python
df["level_code"] = df["level"].map({"Beginner": 1, "Intermediate": 2, "Advanced": 3})
```

## apply: use your own function
```python
def grade(score):
    if score >= 90: return "A"
    if score >= 75: return "B"
    if score >= 60: return "C"
    return "D"

df["grade"] = df["score"].apply(grade)
```

## apply across a whole row
```python
df["label"] = df.apply(lambda r: f"{r['name']} ({r['course']})", axis=1)
```

> `apply` with `axis=1` is slow on big data. Prefer operations on whole columns, or `np.where`, when you can.

## Binning numbers into groups
```python
df["age_group"] = pd.cut(df["age"], bins=[0, 18, 25, 40, 100],
                         labels=["Teen", "Young", "Adult", "Senior"])
```

## Renaming and reordering
```python
df = df.rename(columns={"score": "marks"})
df = df[["name", "course", "marks", "grade"]]
```

## Practice
1. Add a `grade` column using `apply`.
2. Group ages into bands with `pd.cut`.
3. Turn "yes" and "no" into `True` and `False` with `map`.

=== Merging DataFrames ===
Data often comes split across several tables, just like the tables in SQL.

```python
students = pd.DataFrame({
    "student_id": [1, 2, 3, 4],
    "name": ["Asha", "Ravi", "Meena", "Kiran"],
})
enrollments = pd.DataFrame({
    "student_id": [1, 1, 2, 3, 5],
    "course": ["Python", "SQL", "Java", "Python", "React"],
})
```

## merge (like a SQL JOIN)
```python
pd.merge(students, enrollments, on="student_id", how="inner")   # only the matches
pd.merge(students, enrollments, on="student_id", how="left")    # every student
pd.merge(students, enrollments, on="student_id", how="outer")   # everything
```

```output
   student_id   name  course
0           1   Asha  Python
1           1   Asha     SQL
2           2   Ravi    Java
3           3  Meena  Python
4           4  Kiran     NaN      <- how="left"
```

## When the key columns have different names
```python
pd.merge(a, b, left_on="id", right_on="student_id")
```

## concat: stacking tables
```python
jan = pd.read_csv("sales_jan.csv")
feb = pd.read_csv("sales_feb.csv")
all_sales = pd.concat([jan, feb], ignore_index=True)
```

## Checking a merge
After a merge, always check the number of rows. Duplicate keys can quietly multiply them.

```python
merged = students.merge(enrollments, on="student_id", how="left", indicator=True)
merged["_merge"].value_counts()
```

## Practice
1. Merge students and enrollments, and find the students who have no courses.
2. Stack 3 small monthly DataFrames with `concat`.
3. Use `indicator=True` to find the enrollments for students who don't exist.

=== Week 4 practice: cleaning a messy file ===
This week's project cleans a realistic, messy dataset from start to finish.

## The messy data
```python
import pandas as pd
import numpy as np

raw = pd.DataFrame({
    "Name ": [" asha", "RAVI", "Meena", "Meena", "kiran ", None],
    "Join Date": ["01-06-2026", "03/06/2026", "05-06-2026", "05-06-2026", "bad", "10-06-2026"],
    "Fee": ["₹12,000", "₹9,500", "n/a", "n/a", "₹15,000", "₹8,000"],
    "Course": ["python", "Java", "PYTHON", "PYTHON", "sql", "java"],
    "Score": [91, 84, None, None, 188, 69],
})
```

## Your cleaning tasks
1. Clean up the column names: lowercase, with `_` instead of spaces.
2. Remove the exact duplicate rows.
3. Tidy the names: trim the spaces, use title case, and drop the rows with no name.
4. Turn the join dates into real dates, whether they use `-` or `/`. Invalid dates become `NaT`.
5. Turn the fees into numbers.
6. Make the course names consistent, in title case.
7. Treat scores above 100 as errors: set them to `NaN`, then fill them with the median.

## A sample solution
```python
df = raw.copy()
df.columns = df.columns.str.strip().str.lower().str.replace(" ", "_")
df = df.drop_duplicates()
df["name"] = df["name"].str.strip().str.title()
df = df.dropna(subset=["name"])
df["join_date"] = pd.to_datetime(df["join_date"].str.replace("/", "-"), format="%d-%m-%Y", errors="coerce")
df["fee"] = pd.to_numeric(df["fee"].str.replace("[₹,]", "", regex=True), errors="coerce")
df["course"] = df["course"].str.title()
df.loc[df["score"] > 100, "score"] = np.nan
df["score"] = df["score"].fillna(df["score"].median())
df
```

## Write a cleaning log
In a Markdown cell, list every problem you found and how you fixed it. Real teams expect this kind of record.

## Week 4 checklist
- I can handle missing values and duplicates.
- I can fix data types and transform columns.
- I can merge and stack DataFrames.
