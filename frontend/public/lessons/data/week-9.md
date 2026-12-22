=== Logistic regression ===
Despite its name, **logistic regression** is a **classification** model. It predicts the **probability** of a class, such as pass or fail.

```python
import pandas as pd
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split

rng = np.random.default_rng(0)
n = 300
df = pd.DataFrame({
    "hours": rng.uniform(0, 10, n),
    "attendance": rng.uniform(40, 100, n),
})
logit = -8 + 0.6 * df["hours"] + 0.07 * df["attendance"]
df["passed"] = (rng.random(n) < 1 / (1 + np.exp(-logit))).astype(int)

X = df[["hours", "attendance"]]
y = df["passed"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, stratify=y, random_state=42)

clf = LogisticRegression().fit(X_train, y_train)
print("Accuracy:", clf.score(X_test, y_test).round(3))
```

## Probabilities
```python
new = pd.DataFrame({"hours": [2, 8], "attendance": [60, 90]})
clf.predict_proba(new)[:, 1]   # the chance of passing
clf.predict(new)               # the class, using a 0.5 threshold
```

## Changing the threshold
```python
probs = clf.predict_proba(X_test)[:, 1]
at_risk = probs < 0.6          # flag more students as needing support
```

## Practice
1. Train the model above, and predict the chance of passing for 3 students.
2. What happens to the number of students flagged when you change the threshold to 0.3, and then to 0.7?
3. Check `clf.coef_`. Which feature matters more?

=== Decision trees ===
A **decision tree** learns a flowchart of yes/no questions.

```python
from sklearn.tree import DecisionTreeClassifier, plot_tree
import matplotlib.pyplot as plt

tree = DecisionTreeClassifier(max_depth=3, random_state=42)
tree.fit(X_train, y_train)
print("Test accuracy:", tree.score(X_test, y_test).round(3))

plt.figure(figsize=(12, 6))
plot_tree(tree, feature_names=X.columns, class_names=["Fail", "Pass"], filled=True)
plt.show()
```

## Why use trees?
- They're easy to explain: "if hours < 3.2 and attendance < 70, then the student fails".
- They need no scaling, and they handle non-linear patterns.

## Their weakness: overfitting
A deep tree memorises the training data. Control it with:
- `max_depth`: how deep the tree can go
- `min_samples_leaf`: the minimum number of samples in each leaf

## Random forests
Many trees, each trained on a random sample of the data, vote together. They're usually more accurate and more stable:

```python
from sklearn.ensemble import RandomForestClassifier
rf = RandomForestClassifier(n_estimators=200, random_state=42).fit(X_train, y_train)
print(rf.score(X_test, y_test).round(3))
print(dict(zip(X.columns, rf.feature_importances_.round(3))))
```

## Practice
1. Train trees with `max_depth` set to 2, 5 and None, and compare the training and test accuracy.
2. Draw the depth-2 tree, and explain it in words.
3. Train a random forest and look at the feature importances.

=== Classification metrics ===
Accuracy alone can mislead you, especially when one class is rare.

## The confusion matrix
```python
from sklearn.metrics import confusion_matrix, ConfusionMatrixDisplay

pred = clf.predict(X_test)
ConfusionMatrixDisplay.from_predictions(y_test, pred, display_labels=["Fail", "Pass"])
```

```text
                Predicted Fail   Predicted Pass
Actual Fail          TN               FP
Actual Pass          FN               TP
```

## Precision, recall and F1
- **Precision** = TP / (TP + FP): of those predicted to pass, how many really passed?
- **Recall** = TP / (TP + FN): of those who really passed, how many did the model find?
- **F1:** a balance of precision and recall

```python
from sklearn.metrics import classification_report
print(classification_report(y_test, pred, target_names=["Fail", "Pass"]))
```

## Which one matters more?
- **Missing a positive is costly** (disease screening, at-risk students): focus on **recall**.
- **False alarms are costly** (spam filters): focus on **precision**.

## ROC AUC
This measures how well the model ranks positives above negatives, at every threshold. 0.5 is random guessing, and 1.0 is perfect.

```python
from sklearn.metrics import roc_auc_score
roc_auc_score(y_test, clf.predict_proba(X_test)[:, 1])
```

> If 95% of students pass, a model that always predicts "pass" is 95% accurate and completely useless. Always check recall for the minority class.

## Practice
1. Print the confusion matrix and the classification report for your model.
2. Calculate precision and recall by hand from the matrix.
3. Compare the ROC AUC of logistic regression and a random forest.

=== Feature engineering and scaling ===
Better features often help more than a fancier model.

## Creating features
```python
df["study_per_attendance"] = df["hours"] / df["attendance"]
df["high_attendance"] = (df["attendance"] >= 85).astype(int)
sales["month"] = sales["date"].dt.month
sales["is_weekend"] = sales["date"].dt.weekday >= 5
```

## Encoding categories
```python
pd.get_dummies(tips, columns=["day", "time"], drop_first=True)
```

## Scaling
Some models (logistic regression, KNN, k-means) are sensitive to scale. Without scaling, a salary in lakhs would swamp an age measured in years.

```python
from sklearn.preprocessing import StandardScaler

scaler = StandardScaler()
X_train_s = scaler.fit_transform(X_train)   # fit on the TRAINING data only
X_test_s = scaler.transform(X_test)         # reuse the same scaling
```

## Pipelines (the clean way)
A pipeline chains the steps together, which prevents data leakage:

```python
from sklearn.pipeline import make_pipeline
from sklearn.compose import make_column_transformer
from sklearn.preprocessing import OneHotEncoder

pre = make_column_transformer(
    (StandardScaler(), ["total_bill", "size"]),
    (OneHotEncoder(drop="first"), ["day", "time", "smoker"]),
)
pipe = make_pipeline(pre, LogisticRegression(max_iter=1000))
```

## Practice
1. Add 2 new features to the pass/fail data. Does the accuracy improve?
2. Compare logistic regression with and without scaling.
3. Build a pipeline for the tips data that predicts `time` (Lunch or Dinner).

=== Clustering with k-means ===
**Clustering** is unsupervised: it groups similar rows together, with **no labels**.

## k-means in 4 steps
1. Choose k, the number of clusters.
2. Place k centres at random.
3. Assign each point to its nearest centre.
4. Move each centre to the average of its points, and repeat until nothing changes.

```python
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler

rng = np.random.default_rng(3)
customers = pd.DataFrame({
    "visits_per_month": np.concatenate([rng.normal(2, 1, 50), rng.normal(10, 2, 50), rng.normal(6, 1, 50)]),
    "avg_spend": np.concatenate([rng.normal(300, 80, 50), rng.normal(400, 90, 50), rng.normal(1500, 200, 50)]),
})

X = StandardScaler().fit_transform(customers)
km = KMeans(n_clusters=3, n_init=10, random_state=42).fit(X)
customers["cluster"] = km.labels_

plt.scatter(customers["visits_per_month"], customers["avg_spend"], c=customers["cluster"], cmap="viridis")
plt.xlabel("Visits per month")
plt.ylabel("Average spend")
plt.show()
```

## Choosing k: the elbow method
```python
inertias = [KMeans(n_clusters=k, n_init=10, random_state=42).fit(X).inertia_ for k in range(1, 9)]
plt.plot(range(1, 9), inertias, marker="o")
plt.xlabel("k")
plt.ylabel("Inertia")
plt.show()
```

Look for the "elbow", the point where adding more clusters stops helping much.

## Describing the clusters
```python
customers.groupby("cluster").mean().round(1)
```

Give each cluster a business name, such as "Occasional", "Loyal" and "Big spenders".

## Practice
1. Run the example and name the 3 clusters.
2. Use the elbow method to choose k.
3. Cluster the `tips` data on `total_bill` and `tip`, and describe the groups you find.

## Week 9 checklist
- I can train logistic regression, decision tree and random forest classifiers.
- I can evaluate classifiers with a confusion matrix, precision, recall and AUC.
- I can engineer features, use scaling and pipelines, and cluster data with k-means.
