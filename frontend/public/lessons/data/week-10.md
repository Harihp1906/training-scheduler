=== Final project part 1: question and data ===
Welcome to the final week! You'll complete an **end-to-end data science project**, from a question all the way to a presentation.

## The project: predicting which students will complete a course
A training platform wants to know **which students are likely to complete a course**, so that mentors can help the others early.

## Step 1: define the question
- **Goal:** predict `completed` (1 or 0) from what we know about each student in the first few weeks.
- **Type:** binary classification.
- **Success metric:** **recall** for the students who don't complete (we don't want to miss them), plus ROC AUC.

## Step 2: get the data
Generate a realistic dataset (in a real job, it would come from the platform's database):

```python
import numpy as np
import pandas as pd

rng = np.random.default_rng(2026)
n = 1200
df = pd.DataFrame({
    "course": rng.choice(["Python", "Java", "SQL", "React", "Data Science"], n),
    "level": rng.choice(["Beginner", "Intermediate", "Advanced"], n, p=[0.5, 0.35, 0.15]),
    "week1_hours": rng.gamma(2, 2, n).round(1),
    "lessons_read_wk2": rng.integers(0, 11, n),
    "quiz_avg": rng.normal(65, 15, n).clip(0, 100).round(),
    "logins_per_week": rng.poisson(3, n),
    "has_mentor": rng.choice([0, 1], n, p=[0.6, 0.4]),
})
logit = (-4 + 0.25 * df["week1_hours"] + 0.3 * df["lessons_read_wk2"]
         + 0.03 * df["quiz_avg"] + 0.2 * df["logins_per_week"] + 0.8 * df["has_mentor"]
         - 0.6 * (df["level"] == "Advanced"))
df["completed"] = (rng.random(n) < 1 / (1 + np.exp(-logit))).astype(int)

# add some realistic mess
df.loc[rng.choice(n, 40, replace=False), "quiz_avg"] = np.nan
df.to_csv("students_project.csv", index=False)
```

## Today's tasks
1. Create `final_project.ipynb` with Markdown sections for every step.
2. Write the problem statement and the success metric at the top.
3. Generate the data and save it, then reload it with `read_csv`.

=== Final project part 2: cleaning and EDA ===
## Cleaning
```python
df = pd.read_csv("students_project.csv")
df.info()
df.isnull().sum()
df["quiz_avg"] = df["quiz_avg"].fillna(df["quiz_avg"].median())
df.duplicated().sum()
```

## Exploratory analysis
Answer these questions with numbers **and** charts:

1. What's the overall completion rate? Are the classes balanced?
2. How does the completion rate vary by course and by level?
3. Do students who complete a course read more lessons in week 2?
4. How much difference does a mentor make?
5. Which number features are most correlated with `completed`?

```python
import seaborn as sns
import matplotlib.pyplot as plt

df["completed"].mean()
df.groupby("level")["completed"].mean().sort_values()
sns.barplot(data=df, x="course", y="completed")
sns.boxplot(data=df, x="completed", y="lessons_read_wk2")
df.groupby("has_mentor")["completed"].mean()
df.select_dtypes("number").corr()["completed"].sort_values(ascending=False)
```

## Today's deliverable
A section headed "EDA findings", with at least 4 charts and 4–6 written findings. Use the storytelling rules from Week 6: the conclusion goes in the title.

=== Final project part 3: modelling ===
## Preparing the features
```python
from sklearn.model_selection import train_test_split
from sklearn.compose import make_column_transformer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.pipeline import make_pipeline
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier

num = ["week1_hours", "lessons_read_wk2", "quiz_avg", "logins_per_week", "has_mentor"]
cat = ["course", "level"]

X = df[num + cat]
y = df["completed"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)

pre = make_column_transformer(
    (StandardScaler(), num),
    (OneHotEncoder(handle_unknown="ignore"), cat),
)
```

## Training two models
```python
logreg = make_pipeline(pre, LogisticRegression(max_iter=1000)).fit(X_train, y_train)
forest = make_pipeline(pre, RandomForestClassifier(n_estimators=300, random_state=42)).fit(X_train, y_train)
```

## Comparing them
```python
from sklearn.metrics import classification_report, roc_auc_score

for name, model in [("Logistic", logreg), ("Forest", forest)]:
    probs = model.predict_proba(X_test)[:, 1]
    print(name, "AUC:", round(roc_auc_score(y_test, probs), 3))
    print(classification_report(y_test, model.predict(X_test), target_names=["Not completed", "Completed"]))
```

## Always include a baseline
```python
print("Baseline accuracy:", max(y_test.mean(), 1 - y_test.mean()).round(3))
```

## Today's deliverable
A table that compares the baseline, logistic regression and the random forest on accuracy, recall for "Not completed", and AUC.

=== Final project part 4: improving the model ===
## 1. Tuning the hyperparameters
```python
from sklearn.model_selection import GridSearchCV

grid = GridSearchCV(
    make_pipeline(pre, RandomForestClassifier(random_state=42)),
    param_grid={
        "randomforestclassifier__max_depth": [4, 6, 10, None],
        "randomforestclassifier__min_samples_leaf": [1, 5, 10],
    },
    scoring="roc_auc",
    cv=5,
)
grid.fit(X_train, y_train)
print(grid.best_params_, round(grid.best_score_, 3))
best = grid.best_estimator_
```

## 2. Choosing a threshold
Our goal is to catch the students who won't complete, so we flag anyone whose chance of completing is below a threshold:

```python
import numpy as np
from sklearn.metrics import recall_score, precision_score

probs = best.predict_proba(X_test)[:, 1]
for t in [0.4, 0.5, 0.6, 0.7]:
    at_risk = (probs < t).astype(int)          # 1 means flagged as at risk
    actual_risk = (y_test == 0).astype(int)
    print(t, "recall:", round(recall_score(actual_risk, at_risk), 2),
             "precision:", round(precision_score(actual_risk, at_risk), 2))
```

Choose the threshold that matches how many students the mentors can actually help.

## 3. Explaining the model
```python
from sklearn.inspection import permutation_importance
r = permutation_importance(best, X_test, y_test, n_repeats=10, random_state=42, scoring="roc_auc")
pd.Series(r.importances_mean, index=X_test.columns).sort_values(ascending=False)
```

## 4. Saving the model
```python
import joblib
joblib.dump(best, "completion_model.joblib")
```

## Today's deliverable
The final model, the threshold you chose and why, and a chart of the feature importances.

=== Final project part 5: presenting results ===
A model is only valuable if people understand it and act on it.

## Structuring the presentation (5–7 slides, or a notebook summary)
1. **The problem:** "Around X% of students don't complete their course, and we want to help them early."
2. **The data:** what you used (1,200 students, and the features from their first two weeks).
3. **Key findings:** 3 charts with conclusions in the titles. For example: "Students with mentors complete 20 points more often."
4. **The model:** what it does, how well it works (recall and AUC compared with the baseline), and its limits.
5. **Recommendations:** for example, "Contact any student flagged by the model in week 2", and "Offer mentors to Advanced-level students".
6. **Next steps:** collect real data, test the impact with an A/B test, and retrain the model every month.

## Writing for non-technical readers
- Lead with the **answer**, not the method.
- Use plain words: "the model catches 8 out of 10 at-risk students", not "recall = 0.81".
- Be honest about the limits: the data is simulated, and correlation isn't causation.

## Final checklist
- The notebook runs from top to bottom (Restart & Run All).
- Every chart is labelled and has a clear title.
- The results are compared with a baseline.
- The recommendations follow from the evidence.

## 🎉 Course complete!
Over 10 weeks you have learned the whole data science workflow: Python, NumPy, Pandas, cleaning, analysis, visualisation, statistics, machine learning and communication.

## What to learn next
- **SQL & Database Design**, on this platform, because real data lives in databases
- **Deep learning** with PyTorch or TensorFlow
- **Dashboards** with Streamlit, Power BI or Tableau
- A **portfolio** of 2–3 projects on GitHub that use real public datasets

> Take the final exam from the course page to earn your certificate.
