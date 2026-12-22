=== Descriptive statistics ===
**Descriptive statistics** summarise data with a few numbers.

## Measures of centre
- **Mean:** the average. It is sensitive to outliers.
- **Median:** the middle value. It is robust to outliers.
- **Mode:** the most common value.

```python
import pandas as pd
tips = pd.read_csv("https://raw.githubusercontent.com/mwaskom/seaborn-data/master/tips.csv")

tips["total_bill"].mean(), tips["total_bill"].median(), tips["size"].mode()[0]
```

## Measures of spread
- **Range:** the maximum minus the minimum
- **Variance and standard deviation:** how far the values typically sit from the mean
- **IQR** (interquartile range): Q3 − Q1, the middle 50% of the data

```python
s = tips["total_bill"]
s.max() - s.min()
s.std()
q1, q3 = s.quantile([0.25, 0.75])
iqr = q3 - q1
```

## Finding outliers with the IQR rule
```python
low, high = q1 - 1.5 * iqr, q3 + 1.5 * iqr
outliers = tips[(s < low) | (s > high)]
len(outliers)
```

## Shape
- **Skewness:** a positive value means a long tail to the right, as with incomes.

```python
s.skew()
```

## Practice
1. Calculate the mean, median, standard deviation and IQR of `tip`.
2. Find the outlier bills using the IQR rule.
3. Is `total_bill` skewed? Check with `.skew()` and a histogram.

=== Distributions ===
A **distribution** shows how often each value occurs.

## The normal distribution
The bell curve. Many natural measurements roughly follow it, such as heights and measurement errors.

```python
import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng(0)
heights = rng.normal(loc=165, scale=8, size=5000)
plt.hist(heights, bins=40)
plt.show()
```

## The 68–95–99.7 rule
For normal data:
- about **68%** of values lie within 1 standard deviation of the mean
- about **95%** within 2
- about **99.7%** within 3

```python
m, sd = heights.mean(), heights.std()
((heights > m - sd) & (heights < m + sd)).mean()   # about 0.68
```

## Z-scores
A **z-score** says how many standard deviations a value lies from the mean:

```python
z = (heights - m) / sd
```

A z-score above 3 or below −3 is often treated as an outlier.

## Other shapes you'll meet
- **Uniform:** every value is equally likely, like a fair die.
- **Skewed:** a long tail, as with incomes, prices and waiting times.
- **Binomial:** the number of successes in n tries, like heads in 10 coin flips.

```python
rng.binomial(n=10, p=0.5, size=1000)
```

## Practice
1. Simulate 10,000 rolls of a die and draw a histogram. Is it uniform?
2. Check the 68–95–99.7 rule on simulated normal data.
3. Calculate z-scores for the tip amounts, and list the tips with |z| > 3.

=== Correlation ===
**Correlation** measures how strongly two number columns move together. It runs from −1 to +1.

- **+1:** perfect positive (as one rises, so does the other)
- **0:** no straight-line relationship
- **−1:** perfect negative (as one rises, the other falls)

```python
tips[["total_bill", "tip", "size"]].corr().round(2)
```

```output
            total_bill   tip  size
total_bill        1.00  0.68  0.60
tip               0.68  1.00  0.49
size              0.60  0.49  1.00
```

## Always look at a chart too
```python
import seaborn as sns
sns.regplot(data=tips, x="total_bill", y="tip")
```

Very different patterns can share the same correlation, so always plot the data.

## Correlation is not causation
Ice-cream sales and drowning cases are correlated, because **both** rise in summer. A third variable, temperature, drives both of them.

## Spearman correlation
This version is based on ranks. It's better for skewed data, or for relationships that are not straight lines:

```python
tips["total_bill"].corr(tips["tip"], method="spearman")
```

## Practice
1. Draw a heatmap of the correlations in a dataset of your choice.
2. Find the strongest positive and the strongest negative pairs.
3. Think of an example of correlation without causation from daily life.

=== Sampling and hypothesis testing ===
Usually we can't measure everyone, so we study a **sample** and draw conclusions about the whole **population**.

## Sampling
```python
sample = tips.sample(n=50, random_state=1)
sample["tip"].mean(), tips["tip"].mean()
```

Bigger random samples give estimates closer to the truth.

## Hypothesis testing: the idea
1. **Null hypothesis (H₀):** there is no difference. For example, smokers and non-smokers tip the same.
2. **Alternative (H₁):** there is a difference.
3. Calculate a **p-value**: the probability of seeing a difference at least this big if H₀ were true.
4. If p < 0.05 (a common threshold), **reject** H₀.

## A two-sample t-test
```python
from scipy import stats   # pip install scipy

smokers = tips.loc[tips["smoker"] == "Yes", "tip"]
non_smokers = tips.loc[tips["smoker"] == "No", "tip"]

t, p = stats.ttest_ind(smokers, non_smokers, equal_var=False)
print(f"t = {t:.2f}, p = {p:.3f}")
```

If p is greater than 0.05, we **can't** conclude that the groups tip differently.

## Things to keep in mind
- "Not significant" doesn't prove that there's no difference.
- With huge samples, even tiny, unimportant differences become significant. Look at the **size** of the effect too.
- Decide on your test **before** you look at the results.

## Practice
1. Test whether the average bill differs between lunch and dinner.
2. Take 100 random samples of size 30, plot their means, and look at the shape.
3. Explain a p-value in one sentence, in your own words.

=== Week 7 practice: exploratory analysis ===
This week's project is a full **exploratory data analysis (EDA)** using statistics and charts.

## The dataset
Use Seaborn's `penguins` dataset:

```python
import seaborn as sns
import pandas as pd
penguins = sns.load_dataset("penguins")
```

## An EDA template
1. **Overview:** `shape`, `info()`, `head()`, the missing values
2. **Clean:** decide how to handle the missing values
3. **Univariate:** describe and plot each important column
4. **Bivariate:** the relationships between pairs of columns (scatter plots, correlation)
5. **Groups:** compare the species and the islands (groupby, box plots)
6. **A test:** is the difference you noticed statistically significant?
7. **Summary:** 5 key findings, in plain language

## Starter code
```python
penguins.isnull().sum()
penguins = penguins.dropna()

penguins.describe()
penguins["species"].value_counts()

sns.histplot(data=penguins, x="flipper_length_mm", hue="species", multiple="stack")
sns.scatterplot(data=penguins, x="flipper_length_mm", y="body_mass_g", hue="species")
sns.boxplot(data=penguins, x="species", y="bill_length_mm")

penguins.groupby("species")[["body_mass_g", "flipper_length_mm"]].mean().round(1)
penguins.select_dtypes("number").corr().round(2)
```

## Deliverable
A clean notebook with headings for each step, at least 5 well-labelled charts, and a final "Key findings" Markdown cell.

## Week 7 checklist
- I can describe data with measures of centre and spread.
- I understand distributions, z-scores and correlation.
- I can run and interpret a basic hypothesis test.
