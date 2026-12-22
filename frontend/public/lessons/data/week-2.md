=== NumPy arrays ===
**NumPy** is the foundation of the Python data world. Pandas, Matplotlib and scikit-learn are all built on top of it.

```python
import numpy as np

marks = np.array([78, 92, 65, 88, 70])
print(marks)
print(marks.dtype, marks.shape, marks.ndim)
```

```output
[78 92 65 88 70]
int64 (5,) 1
```

## Why not just use lists?
- NumPy arrays are **much faster**, and they use less memory.
- You can do maths on the whole array at once:

```python
print(marks + 5)      # [83 97 70 93 75]
print(marks * 1.1)
```

## Creating arrays
```python
np.zeros(5)                 # [0. 0. 0. 0. 0.]
np.ones((2, 3))             # 2 x 3 of ones
np.arange(0, 10, 2)         # [0 2 4 6 8]
np.linspace(0, 1, 5)        # 5 evenly spaced values from 0 to 1
np.random.default_rng(42).integers(1, 100, size=6)
```

## 2D arrays
```python
grid = np.array([[1, 2, 3],
                 [4, 5, 6]])
print(grid.shape)           # (2, 3)
print(grid.reshape(3, 2))
print(grid.T)               # transpose
```

## Practice
1. Create an array of 10 random marks between 35 and 100.
2. Add 5 bonus marks to every value, but cap the result at 100 using `np.minimum`.
3. Create a 3 x 4 array with `arange` and `reshape`.

=== Indexing and slicing ===
## 1D arrays
```python
a = np.array([10, 20, 30, 40, 50])
print(a[0], a[-1])     # 10 50
print(a[1:4])          # [20 30 40]
print(a[::2])          # [10 30 50]
```

## 2D arrays: [row, column]
```python
m = np.array([[1, 2, 3],
              [4, 5, 6],
              [7, 8, 9]])
print(m[1, 2])        # 6
print(m[0])           # the first row: [1 2 3]
print(m[:, 1])        # the second column: [2 5 8]
print(m[:2, 1:])      # [[2 3] [5 6]]
```

## Boolean indexing (filtering)
This is very powerful:

```python
marks = np.array([45, 82, 67, 90, 38])
print(marks > 60)            # [False  True  True  True False]
print(marks[marks > 60])     # [82 67 90]
print(marks[(marks > 40) & (marks < 80)])   # use & and |, with brackets
```

## Changing values with a condition
```python
marks[marks < 40] = 40       # raise every failing mark to 40
```

## np.where
```python
result = np.where(marks >= 50, "Pass", "Fail")
```

## Practice
1. From a 5 x 5 array of `arange(25)`, select the middle 3 x 3 block.
2. Select every value above the mean from an array of temperatures.
3. Use `np.where` to label numbers "even" or "odd".

=== Array operations and broadcasting ===
## Element-wise operations
```python
a = np.array([1, 2, 3])
b = np.array([10, 20, 30])
print(a + b, a * b, b / a, a ** 2)
print(np.sqrt(b), np.log(b), np.round(b / 7, 2))
```

## Aggregations along an axis
```python
scores = np.array([[78, 92, 65],    # student 1: 3 subjects
                   [88, 70, 95],    # student 2
                   [60, 85, 75]])   # student 3

print(scores.sum())            # everything
print(scores.mean(axis=0))     # the average of each subject (down the columns)
print(scores.mean(axis=1))     # the average of each student (along the rows)
print(scores.argmax(axis=1))   # the index of each student's best subject
```

> `axis=0` goes **down** the rows (one result per column). `axis=1` goes **across** the columns (one result per row).

## Broadcasting
NumPy automatically stretches smaller arrays to match bigger ones:

```python
weights = np.array([0.3, 0.3, 0.4])          # how much each subject counts
weighted = scores * weights                   # (3,3) * (3,) works
print(weighted.sum(axis=1))                   # each student's weighted score
```

## Normalising each column
```python
norm = (scores - scores.min(axis=0)) / (scores.max(axis=0) - scores.min(axis=0))
```

## Practice
1. For the score matrix, find the best student in each subject.
2. Convert a matrix of Celsius temperatures to Fahrenheit in one line.
3. Subtract each row's mean from that row (hint: `keepdims=True`).

=== Statistics with NumPy ===
```python
data = np.array([12, 15, 11, 18, 22, 15, 30, 14])

print(np.mean(data))          # the average
print(np.median(data))        # the middle value
print(np.std(data))           # the standard deviation (the spread)
print(np.var(data))           # the variance
print(np.min(data), np.max(data))
print(np.percentile(data, [25, 50, 75]))
```

## Mean or median?
The **mean** is pulled by extreme values. The **median** isn't:

```python
salaries = np.array([30, 32, 35, 33, 31, 300])   # in thousands
print(np.mean(salaries), np.median(salaries))     # 76.8 versus 32.5
```

For skewed data, such as salaries or house prices, report the median.

## Correlation
```python
hours = np.array([1, 2, 3, 4, 5, 6])
score = np.array([52, 58, 65, 70, 74, 83])
print(np.corrcoef(hours, score)[0, 1])   # close to 1: a strong positive link
```

## Random sampling
```python
rng = np.random.default_rng(0)
sample = rng.normal(loc=70, scale=10, size=1000)   # 1000 fake exam scores
print(sample.mean().round(1), sample.std().round(1))
```

## Practice
1. Compare the mean and median of a list that contains one huge outlier.
2. Find the 90th percentile of 1000 random normal values.
3. Calculate the correlation between two arrays you make up yourself.

=== Week 2 practice: exam scores ===
This week's project uses NumPy for a complete analysis of exam scores.

## The data
```python
import numpy as np

rng = np.random.default_rng(7)
# 30 students x 4 subjects (Maths, Science, English, CS)
scores = np.clip(rng.normal(68, 14, size=(30, 4)).round(), 0, 100)
subjects = np.array(["Maths", "Science", "English", "CS"])
```

## Answer these questions
1. Each subject's average, median and standard deviation.
2. Each student's total and average.
3. The top 3 students by average (hint: `np.argsort`).
4. The hardest subject, which has the lowest average.
5. How many students failed (below 40) at least one subject?
6. Each subject's grade counts (A: 90+, B: 75+, C: 60+, D: 40+, F).

## Sample solution (parts)
```python
print(dict(zip(subjects, scores.mean(axis=0).round(1))))

student_avg = scores.mean(axis=1)
top3 = np.argsort(student_avg)[::-1][:3]
print("Top 3 students:", top3, student_avg[top3].round(1))

print("Hardest:", subjects[scores.mean(axis=0).argmin()])

failed_any = (scores < 40).any(axis=1).sum()
print("Students with a fail:", failed_any)

bins = [0, 40, 60, 75, 90, 101]
for i, name in enumerate(subjects):
    counts, _ = np.histogram(scores[:, i], bins=bins)
    print(name, dict(zip(["F", "D", "C", "B", "A"], counts)))
```

## Challenge
Scale each subject so that its highest score becomes 100 (this is called curving), and compare the averages before and after.

## Week 2 checklist
- I can create, index and filter NumPy arrays.
- I understand axes and broadcasting.
- I can calculate the basic statistics.
