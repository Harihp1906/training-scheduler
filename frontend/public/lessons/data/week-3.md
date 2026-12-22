=== Pandas Series ===
**Pandas** is the main tool for working with tables of data. Its two building blocks are the **Series** (one column) and the **DataFrame** (a table).

```python
import pandas as pd

marks = pd.Series([78, 92, 65, 88], index=["Asha", "Ravi", "Meena", "Kiran"])
print(marks)
```

```output
Asha     78
Ravi     92
Meena    65
Kiran    88
dtype: int64
```

## Access by label or by position
```python
marks["Ravi"]        # 92
marks.iloc[0]        # 78
marks[marks > 80]    # filter
```

## Maths and statistics
```python
marks + 5
marks.mean(), marks.max(), marks.idxmax()   # idxmax gives the label of the maximum
marks.describe()
marks.sort_values(ascending=False)
```

## From a dictionary
```python
pop = pd.Series({"Chennai": 11.5, "Madurai": 1.6, "Coimbatore": 2.2})
```

## Counting values
```python
cities = pd.Series(["Chennai", "Madurai", "Chennai", "Salem", "Chennai"])
cities.value_counts()
```

## Practice
1. Create a Series of 7 daily temperatures, with the day names as the index.
2. Find the hottest day with `idxmax`.
3. Use `value_counts` on a Series of favourite colours.

=== DataFrames ===
A **DataFrame** is a table: rows and columns, where each column is a Series.

```python
df = pd.DataFrame({
    "name": ["Asha", "Ravi", "Meena", "Kiran", "Divya"],
    "course": ["Python", "Java", "Python", "SQL", "Java"],
    "age": [21, 23, 19, 22, 20],
    "score": [91, 84, 77, 88, 69],
})
df
```

## A first look
```python
df.head(3)        # the first rows
df.shape          # (5, 4)
df.columns
df.dtypes
df.info()
df.describe()     # statistics for the number columns
```

## Columns
```python
df["score"]                 # one column (a Series)
df[["name", "score"]]       # several columns (a DataFrame)
df["passed"] = df["score"] >= 70      # a new column
df["score_pct"] = df["score"] / 100
df = df.drop(columns=["score_pct"])
```

## Rows
```python
df.iloc[0]                  # the first row, by position
df.loc[2, "name"]           # by label and column
```

## Sorting
```python
df.sort_values("score", ascending=False)
df.sort_values(["course", "score"], ascending=[True, False])
```

## Practice
1. Create a DataFrame of 6 products with a name, a category, a price and a stock level.
2. Add a `value = price * stock` column.
3. Sort the products by value, highest first.

=== Reading data ===
Pandas reads data from many sources.

```python
df = pd.read_csv("students.csv")
df = pd.read_excel("students.xlsx")        # needs: pip install openpyxl
df = pd.read_json("students.json")
```

## Useful read_csv options
```python
pd.read_csv(
    "sales.csv",
    sep=";",                      # a different separator
    parse_dates=["date"],         # turn the column into real dates
    usecols=["date", "product", "qty"],
    na_values=["-", "NA"],        # extra values that mean "missing"
    nrows=1000,                   # read only part of a big file
)
```

## Reading from a URL
```python
url = "https://raw.githubusercontent.com/mwaskom/seaborn-data/master/tips.csv"
tips = pd.read_csv(url)
tips.head()
```

## Saving data
```python
df.to_csv("clean.csv", index=False)
df.to_excel("report.xlsx", index=False)
```

## Your first checks on any dataset
```python
df.shape
df.head()
df.info()            # the types, and how many values aren't null
df.isnull().sum()    # the missing values in each column
df.nunique()         # the unique values in each column
```

## Practice
1. Load the `tips` dataset from the URL above.
2. How many rows and columns does it have? Which columns hold text?
3. Save the first 50 rows to `tips_small.csv`.

=== Selecting and filtering ===
## Filtering with conditions
```python
tips[tips["total_bill"] > 30]
tips[(tips["day"] == "Sun") & (tips["size"] >= 4)]
tips[tips["day"].isin(["Sat", "Sun"])]
tips[tips["time"] != "Dinner"]
```

Use `&` (and), `|` (or) and `~` (not), and wrap each condition in brackets.

## loc: rows and columns together
```python
tips.loc[tips["tip"] > 5, ["total_bill", "tip", "day"]]
```

## query: readable filters
```python
tips.query("total_bill > 30 and day == 'Sun'")
```

## Text filters
```python
df[df["name"].str.startswith("A")]
df[df["email"].str.contains("@gmail", na=False)]
```

## Top and bottom rows
```python
tips.nlargest(5, "tip")
tips.nsmallest(3, "total_bill")
```

## Adding a column with a condition
```python
import numpy as np
tips["big_tip"] = np.where(tips["tip"] / tips["total_bill"] > 0.2, "Yes", "No")
```

## Practice
1. Find every dinner on a weekend with a party of more than 3 people.
2. Show the 5 largest tips, with the bill and the day.
3. Add a `tip_pct` column, and find the rows where the tip is 25% or more.

=== Week 3 practice: exploring a dataset ===
This week's project explores the `tips` restaurant dataset with Pandas.

```python
import pandas as pd
tips = pd.read_csv("https://raw.githubusercontent.com/mwaskom/seaborn-data/master/tips.csv")
tips["tip_pct"] = (tips["tip"] / tips["total_bill"] * 100).round(1)
```

## Answer these questions
1. How many meals are in the dataset, and what's the average bill?
2. Which day has the most meals? (`value_counts`)
3. What's the average tip percentage?
4. Show the 5 meals with the highest tip percentage.
5. How many meals were for parties of 5 or more?
6. Do smokers give bigger tips? Compare the mean `tip_pct` for each group with a filter.
7. What share of meals were dinners?

## Sample answers
```python
len(tips), tips["total_bill"].mean().round(2)
tips["day"].value_counts()
tips["tip_pct"].mean().round(1)
tips.nlargest(5, "tip_pct")[["total_bill", "tip", "tip_pct", "day"]]
(tips["size"] >= 5).sum()
tips[tips["smoker"] == "Yes"]["tip_pct"].mean(), tips[tips["smoker"] == "No"]["tip_pct"].mean()
(tips["time"] == "Dinner").mean() * 100
```

## Write your findings
Add a Markdown cell to your notebook with 3–5 sentences that summarise what you found. Communicating results is part of the job!

## Week 3 checklist
- I can create and inspect Series and DataFrames.
- I can read and write CSV files.
- I can select, filter and sort data.
