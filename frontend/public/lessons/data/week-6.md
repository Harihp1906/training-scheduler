=== Matplotlib basics ===
**Matplotlib** is Python's core charting library.

```python
import matplotlib.pyplot as plt

months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"]
students = [120, 150, 180, 170, 220, 260]

plt.figure(figsize=(8, 4))
plt.plot(months, students, marker="o", color="seagreen", linewidth=2)
plt.title("New students per month")
plt.xlabel("Month")
plt.ylabel("Students")
plt.grid(alpha=0.3)
plt.show()
```

## The object-oriented style
This is the style recommended for real work:

```python
fig, ax = plt.subplots(figsize=(8, 4))
ax.plot(months, students, marker="o")
ax.set_title("New students per month")
ax.set_xlabel("Month")
ax.set_ylabel("Students")
plt.show()
```

## Plotting straight from Pandas
```python
import pandas as pd
df = pd.DataFrame({"month": months, "students": students})
df.plot(x="month", y="students", kind="line", marker="o", title="Growth")
```

## Saving a chart
```python
fig.savefig("growth.png", dpi=150, bbox_inches="tight")
```

## Practice
1. Plot a week of temperatures as a line chart, with a title and axis labels.
2. Plot two lines on one chart (two cities), and add `plt.legend()`.
3. Save the chart as a PNG file.

=== Choosing chart types ===
Choose the chart that answers your question.

## Comparing categories: bar chart
```python
courses = ["Python", "Java", "SQL", "React"]
enrolled = [420, 310, 180, 260]
plt.bar(courses, enrolled, color="seagreen")
plt.title("Enrolments by course")
plt.show()

plt.barh(courses, enrolled)   # horizontal bars, for long labels
```

## Change over time: line chart
You saw this yesterday.

## A distribution: histogram
```python
import numpy as np
scores = np.random.default_rng(0).normal(70, 12, 500)
plt.hist(scores, bins=20, edgecolor="white")
plt.title("Distribution of exam scores")
plt.show()
```

## The relationship between two numbers: scatter plot
```python
hours = np.random.default_rng(1).uniform(0, 10, 100)
marks = 40 + hours * 5 + np.random.default_rng(2).normal(0, 6, 100)
plt.scatter(hours, marks, alpha=0.6)
plt.xlabel("Hours studied")
plt.ylabel("Marks")
plt.show()
```

## Comparing distributions: box plot
```python
plt.boxplot([scores[:250], scores[250:]], labels=["Batch A", "Batch B"])
plt.show()
```

## Parts of a whole
A pie chart works for 2–4 parts at most. A sorted bar chart is usually clearer.

## Practice
1. Show the average tip on each day of the `tips` data as a bar chart.
2. Plot a histogram of `total_bill`.
3. Make a scatter plot of `total_bill` against `tip`. What do you notice?

=== Subplots and styling ===
## Several charts in one figure
```python
fig, axes = plt.subplots(1, 3, figsize=(14, 4))

axes[0].bar(courses, enrolled, color="seagreen")
axes[0].set_title("Enrolments")

axes[1].hist(scores, bins=20, color="steelblue")
axes[1].set_title("Scores")

axes[2].scatter(hours, marks, alpha=0.6, color="darkorange")
axes[2].set_title("Hours vs marks")

fig.suptitle("Course dashboard", fontsize=16)
plt.tight_layout()
plt.show()
```

## A grid of charts
```python
fig, axes = plt.subplots(2, 2, figsize=(10, 8))
axes[0, 0].plot(...)
axes[1, 1].bar(...)
```

## Styling
```python
plt.style.use("seaborn-v0_8-whitegrid")   # see plt.style.available

ax.spines[["top", "right"]].set_visible(False)   # remove the clutter
ax.set_ylim(0, 500)
ax.tick_params(axis="x", rotation=45)
```

## Labelling the bars
```python
bars = ax.bar(courses, enrolled)
ax.bar_label(bars, padding=3)
```

## Notes on a chart
```python
ax.annotate("Launch of React course", xy=(4, 220), xytext=(1.5, 250),
            arrowprops=dict(arrowstyle="->"))
```

## Practice
1. Build a 2 × 2 dashboard of the `tips` data.
2. Remove the top and right borders, and label the bars with their values.
3. Add a note that points to the highest value.

=== Seaborn ===
**Seaborn** is built on Matplotlib. It makes good-looking statistical charts with less code, and it works directly with DataFrames.

```python
import seaborn as sns
import matplotlib.pyplot as plt

tips = sns.load_dataset("tips")
sns.set_theme(style="whitegrid")
```

## Bar plot (it shows means, with error bars)
```python
sns.barplot(data=tips, x="day", y="tip")
plt.show()
```

## Colours by group with hue
```python
sns.barplot(data=tips, x="day", y="total_bill", hue="sex")
```

## Distributions
```python
sns.histplot(data=tips, x="total_bill", kde=True)
sns.boxplot(data=tips, x="day", y="total_bill")
sns.violinplot(data=tips, x="time", y="tip")
```

## Relationships
```python
sns.scatterplot(data=tips, x="total_bill", y="tip", hue="time", size="size")
sns.regplot(data=tips, x="total_bill", y="tip")      # adds a trend line
```

## A correlation heatmap
```python
corr = tips.select_dtypes("number").corr()
sns.heatmap(corr, annot=True, cmap="Greens", fmt=".2f")
```

## Many charts at once
```python
sns.pairplot(tips, hue="time")
```

## Practice
1. Draw a box plot of the bills on each day, split by smoker.
2. Draw a heatmap of the correlations between the number columns.
3. Draw a `regplot` of the bill against the tip, and describe the trend.

=== Charts that tell a story ===
A chart is there to **communicate**. Every chart should answer **one clear question**.

## The 5 rules
1. **Put the conclusion in the title:** "Python has the highest completion rate", not "Completion by course".
2. **Highlight what matters,** and grey out the rest.
3. **Remove clutter:** extra borders, heavy gridlines and 3D effects.
4. **Label clearly:** the units, the axes and the data source.
5. **Sort sensibly:** order the bars by value, unless the categories have a natural order.

## Before and after
```python
import matplotlib.pyplot as plt

courses = ["React", "Java", "SQL", "Python"]
completion = [58, 64, 71, 82]
colors = ["#cfd8d3"] * 3 + ["#2d6a4f"]

fig, ax = plt.subplots(figsize=(7, 4))
bars = ax.barh(courses, completion, color=colors)
ax.bar_label(bars, fmt="%d%%", padding=4)
ax.set_title("Python has the highest completion rate", loc="left", fontsize=14, weight="bold")
ax.set_xlabel("Completion rate (%)")
ax.spines[["top", "right", "bottom"]].set_visible(False)
ax.set_xticks([])
plt.tight_layout()
plt.show()
```

## Colour
- Use one highlight colour, and neutral greys for everything else.
- Check that it still works for colour-blind readers: don't rely on red against green alone.
- Use the same colour for the same thing in every chart.

## Common mistakes
- A bar chart's axis that doesn't start at zero, which exaggerates the differences.
- Too many categories. Show the top 5–8, and group the rest as "Other".
- Dual axes that confuse the reader.

## Practice
1. Redesign one of your earlier charts using all 5 rules.
2. Make a chart that answers "Which day brings the biggest bills?"
3. Show the chart to someone and ask what it says. Did they get your message?

## Week 6 checklist
- I can make line, bar, histogram, scatter and box charts.
- I can build dashboards of subplots and style them.
- I can use Seaborn, and design charts that communicate clearly.
