=== What is data science? ===
Welcome to Data Science with Python! This advanced course runs for **10 weeks**, at about **one hour a day, five days a week**. You should already know basic Python (variables, loops, functions, lists and dictionaries). Week 1 includes a quick refresher.

## What is data science?
Data science means turning raw data into **useful answers**. It combines:
- **Programming**, to collect and clean data
- **Statistics**, to understand patterns and uncertainty
- **Visualisation**, to communicate what you found
- **Machine learning**, to make predictions

## The data science workflow
1. **Ask** a clear question, such as "Which students are likely to drop out?"
2. **Collect** the data: files, databases or APIs.
3. **Clean** it: fix missing values, wrong types and duplicates.
4. **Explore** it: summaries and charts.
5. **Model** it: statistics or machine learning.
6. **Communicate** the results: a clear report or dashboard.

## The tools you'll use
- **Jupyter Notebook**: interactive coding
- **NumPy**: fast numerical arrays
- **Pandas**: tables of data
- **Matplotlib** and **Seaborn**: charts
- **scikit-learn**: machine learning

## Course roadmap
- **Weeks 1–5:** setup, NumPy and Pandas
- **Weeks 6–7:** visualisation and statistics
- **Weeks 8–9:** machine learning
- **Week 10:** an end-to-end final project

## Practice
1. Write down 3 questions you'd like to answer with data, from your studies, a hobby or a business.
2. For each question, list the data you would need.

=== Setting up Jupyter ===
## Option 1: Anaconda (recommended for beginners)
Anaconda installs Python, Jupyter, NumPy, Pandas and Matplotlib in one go. Download it from anaconda.com, install it, and then open **Jupyter Notebook** from the Anaconda Navigator.

## Option 2: pip
```bash
python -m venv ds-env
ds-env\Scripts\activate      # Windows   (macOS/Linux: source ds-env/bin/activate)
pip install jupyter numpy pandas matplotlib seaborn scikit-learn
jupyter notebook
```

## Option 3: online
Google Colab runs notebooks in your browser, with nothing to install.

## Using a notebook
- A notebook is made of **cells**. Press **Shift + Enter** to run one.
- **Code cells** run Python. **Markdown cells** hold notes and headings.
- The last line of a cell is shown automatically:

```python
import numpy as np
import pandas as pd
np.__version__, pd.__version__
```

## Useful shortcuts (press Esc first)
- `A` / `B`: add a cell above or below
- `M` / `Y`: turn a cell into Markdown or into code
- `DD`: delete a cell

> Notebook cells can be run in any order. Use **Kernel → Restart & Run All** to check that your notebook works from top to bottom.

## Practice
1. Install Jupyter, or open Google Colab.
2. Create a notebook called `week1.ipynb` with a Markdown title and a code cell.
3. Import NumPy and Pandas, and print their versions.

=== Python refresher: data types and collections ===
A quick review of the Python you'll use every day.

## Basic types
```python
name = "Asha"         # str
age = 21              # int
score = 91.5          # float
passed = True         # bool
print(type(score), f"{name} scored {score:.1f}")
```

## Lists
```python
marks = [78, 92, 65, 88]
marks.append(70)
print(marks[0], marks[-1], marks[1:3], len(marks), sum(marks) / len(marks))
```

## Dictionaries
```python
student = {"name": "Asha", "course": "Data Science", "marks": [91, 88]}
student["city"] = "Chennai"
for key, value in student.items():
    print(key, value)
```

## A list of dictionaries (the shape of a data table)
```python
students = [
    {"name": "Asha", "score": 91},
    {"name": "Ravi", "score": 84},
    {"name": "Meena", "score": 77},
]
top = max(students, key=lambda s: s["score"])
print(top["name"])
```

## Tuples and sets
```python
point = (3, 4)
cities = {"Chennai", "Madurai", "Chennai"}   # {'Chennai', 'Madurai'}
```

## Practice
1. Build a list of 5 dictionaries (name, age, city) and print the average age.
2. Find the unique cities, using a set.
3. Sort the list of dictionaries by age.

=== Python refresher: functions and comprehensions ===
## Functions
```python
def grade(score, pass_mark=40):
    """Return a letter grade for a score."""
    if score >= 90:
        return "A"
    elif score >= 75:
        return "B"
    elif score >= pass_mark:
        return "C"
    return "F"

print(grade(82))
```

## Lambda
```python
square = lambda x: x ** 2
scores = [("Asha", 91), ("Ravi", 84)]
scores.sort(key=lambda s: s[1], reverse=True)
```

## Comprehensions
You'll see these everywhere in data code:

```python
nums = [3, 8, 12, 5, 20]
squares = [n ** 2 for n in nums]
big = [n for n in nums if n > 6]
labels = {n: ("even" if n % 2 == 0 else "odd") for n in nums}
```

## zip and enumerate
```python
names = ["Asha", "Ravi"]
marks = [91, 84]
for i, (n, m) in enumerate(zip(names, marks), start=1):
    print(i, n, m)
```

## Error handling
```python
def safe_float(text):
    try:
        return float(text)
    except ValueError:
        return None

print([safe_float(x) for x in ["3.5", "abc", "10"]])   # [3.5, None, 10.0]
```

## Practice
1. Write `normalise(values)` that rescales a list to the range 0–1.
2. Use a comprehension to convert a list of Celsius values to Fahrenheit.
3. Clean `["12", "x", "7.5", ""]` into numbers, skipping the invalid entries.

=== Working with CSV files ===
**CSV** (comma-separated values) is the most common format for sharing data.

```text
name,course,score
Asha,Python,91
Ravi,Java,84
Meena,Python,77
```

## Reading with the csv module
```python
import csv

with open("scores.csv", newline="") as f:
    reader = csv.DictReader(f)
    rows = list(reader)

print(rows[0])                      # {'name': 'Asha', 'course': 'Python', 'score': '91'}
scores = [int(r["score"]) for r in rows]
print("Average:", sum(scores) / len(scores))
```

Every value arrives as **text**, so convert the numbers yourself.

## Writing a CSV
```python
results = [{"name": "Asha", "grade": "A"}, {"name": "Ravi", "grade": "B"}]

with open("grades.csv", "w", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=["name", "grade"])
    writer.writeheader()
    writer.writerows(results)
```

## Pandas makes this easier
```python
import pandas as pd
df = pd.read_csv("scores.csv")
print(df.head())
print(df["score"].mean())
```

You'll learn Pandas properly in Week 3.

## Practice
1. Create `scores.csv` with 8 rows, and calculate each course's average using the csv module.
2. Write a new CSV that adds a `grade` column.
3. Load the same file with Pandas and compare how short the code is.

## Week 1 checklist
- I understand the data science workflow.
- I can use Jupyter notebooks.
- I'm comfortable with Python collections, functions and CSV files.
