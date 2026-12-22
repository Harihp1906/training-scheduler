=== groupby ===
`groupby` splits the data into groups, calculates something for each group, and combines the results. This is often called **split → apply → combine**.

```python
import pandas as pd
tips = pd.read_csv("https://raw.githubusercontent.com/mwaskom/seaborn-data/master/tips.csv")

tips.groupby("day")["total_bill"].mean()
```

```output
day
Fri     17.15
Sat     20.44
Sun     21.41
Thur    17.68
```

## Several statistics at once
```python
tips.groupby("day")["tip"].agg(["mean", "median", "count"])
```

## Named aggregations
```python
tips.groupby("day").agg(
    meals=("total_bill", "count"),
    avg_bill=("total_bill", "mean"),
    total_tips=("tip", "sum"),
).round(2)
```

## Grouping by several columns
```python
tips.groupby(["day", "time"])["total_bill"].mean().round(2)
```

## Turning the group labels back into columns
```python
summary = tips.groupby("day", as_index=False)["tip"].mean()
```

## transform: put the group result on every row
```python
tips["day_avg_bill"] = tips.groupby("day")["total_bill"].transform("mean")
tips["above_day_avg"] = tips["total_bill"] > tips["day_avg_bill"]
```

## Practice
1. Find the average tip for each party size.
2. Count the meals and the average bill for each combination of day and time.
3. Use `transform` to work out each bill as a percentage of its day's average.

=== Pivot tables ===
A **pivot table** summarises data in a grid, just like the pivot tables in Excel.

```python
pd.pivot_table(
    tips,
    values="tip",
    index="day",          # rows
    columns="time",       # columns
    aggfunc="mean",
).round(2)
```

```output
time  Dinner  Lunch
day
Fri     2.94   2.38
Sat     2.99    NaN
Sun     3.26    NaN
Thur    3.00   2.77
```

## Options
```python
pd.pivot_table(tips, values="total_bill", index="day", columns="smoker",
               aggfunc=["mean", "count"], margins=True, fill_value=0)
```

- `margins=True` adds "All" totals.
- `fill_value=0` replaces `NaN` with 0.

## crosstab: counting combinations
```python
pd.crosstab(tips["day"], tips["time"])
pd.crosstab(tips["day"], tips["smoker"], normalize="index").round(2)   # row percentages
```

## Wide and long data
```python
long = summary.melt(id_vars="day", var_name="metric", value_name="value")
wide = long.pivot(index="day", columns="metric", values="value")
```

## Practice
1. Build a pivot table of the average bill by day (rows) and party size (columns).
2. Use `crosstab` to count the smokers and non-smokers on each day.
3. Add totals with `margins=True`.

=== Dates and time series ===
## Working with dates
```python
sales = pd.DataFrame({
    "date": pd.date_range("2026-01-01", periods=120, freq="D"),
    "revenue": (pd.Series(range(120)) * 15 + 2000).values,
})

sales["year"] = sales["date"].dt.year
sales["month"] = sales["date"].dt.month_name()
sales["weekday"] = sales["date"].dt.day_name()
sales["is_weekend"] = sales["date"].dt.weekday >= 5
```

## The date as the index
```python
ts = sales.set_index("date")["revenue"]
ts.loc["2026-02"]             # all of February
ts.loc["2026-02-10":"2026-02-20"]
```

## Resampling: changing the frequency
```python
ts.resample("W").sum()      # weekly totals
ts.resample("ME").mean()    # monthly averages ("M" in older Pandas)
```

## Rolling averages
These smooth out noisy data:

```python
ts.rolling(window=7).mean()   # a 7-day moving average
```

## Growth
```python
monthly = ts.resample("ME").sum()
monthly.pct_change() * 100    # month-on-month growth in %
```

## Time differences
```python
df["days_to_complete"] = (df["finished"] - df["started"]).dt.days
```

## Practice
1. Create daily data for one year, and resample it to monthly totals.
2. Add a 30-day rolling average.
3. Find which weekday has the highest average revenue.

=== Text data ===
The `.str` accessor applies string methods to a whole column at once.

```python
df = pd.DataFrame({"email": ["asha@gmail.com", "RAVI@Yahoo.com ", "meena@college.edu"],
                   "full_name": ["Asha Kumar", "Ravi S", "Meena Raj"]})

df["email"] = df["email"].str.strip().str.lower()
df["domain"] = df["email"].str.split("@").str[1]
df["first_name"] = df["full_name"].str.split().str[0]
df["name_len"] = df["full_name"].str.len()
df["is_gmail"] = df["email"].str.contains("gmail")
```

## Common methods
- `lower`, `upper`, `title`, `strip`
- `contains`, `startswith`, `endswith`
- `replace`, `split`, `len`, `slice`

## Regular expressions
```python
df["phone"] = pd.Series(["Call 98765-43210", "ph: 9123456789"])
df["digits"] = df["phone"].str.replace(r"\D", "", regex=True)          # keep only the digits
df["pincode"] = pd.Series(["Chennai 600001", "Madurai 625001"]).str.extract(r"(\d{6})")
```

## Counting words
```python
reviews = pd.Series(["great course", "great teacher", "too fast", "great content"])
reviews.str.split().explode().value_counts().head()
```

## Practice
1. Pull the domains out of a list of email addresses and count each one.
2. Clean phone numbers so that only the last 10 digits remain.
3. Find the 5 most common words in a column of reviews.

=== Week 5 practice: sales analysis ===
This week's project uses groupby, pivot tables, dates and text together to answer business questions.

## Generate the data
```python
import pandas as pd
import numpy as np

rng = np.random.default_rng(1)
n = 500
sales = pd.DataFrame({
    "date": pd.to_datetime("2026-01-01") + pd.to_timedelta(rng.integers(0, 180, n), unit="D"),
    "region": rng.choice(["North", "South", "East", "West"], n),
    "product": rng.choice(["Python Course", "Java Course", "SQL Course", "React Course"], n),
    "units": rng.integers(1, 6, n),
    "price": rng.choice([2999, 3999, 4999], n),
})
sales["revenue"] = sales["units"] * sales["price"]
```

## Business questions
1. The total revenue, and the revenue for each region.
2. The best-selling product by units, and by revenue.
3. The monthly revenue trend (resample), and the best month.
4. A pivot table: region × product revenue.
5. The weekday with the highest average revenue.
6. The share of revenue from each product, in %.

## Sample answers
```python
sales["revenue"].sum()
sales.groupby("region")["revenue"].sum().sort_values(ascending=False)
sales.groupby("product").agg(units=("units", "sum"), revenue=("revenue", "sum")).sort_values("revenue", ascending=False)
sales.set_index("date")["revenue"].resample("ME").sum()
pd.pivot_table(sales, values="revenue", index="region", columns="product", aggfunc="sum")
sales.groupby(sales["date"].dt.day_name())["revenue"].mean().sort_values(ascending=False)
(sales.groupby("product")["revenue"].sum() / sales["revenue"].sum() * 100).round(1)
```

## Write it up
Write 5 bullet points for a manager: what's going well, what isn't, and one thing you recommend.

## Week 5 checklist
- I can summarise data with `groupby`, `pivot_table` and `crosstab`.
- I can work with dates, resampling and rolling averages.
- I can clean and analyse text columns.
