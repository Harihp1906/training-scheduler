=== What is machine learning? ===
**Machine learning (ML)** means teaching computers to learn patterns from data instead of following rules written by hand.

## The main types
- **Supervised learning:** you learn from examples that have the answers (**labels**).
  - **Regression** predicts a number, such as a house price or an exam score.
  - **Classification** predicts a category, such as spam or not spam, or pass or fail.
- **Unsupervised learning:** you find structure without labels, such as grouping customers by behaviour (**clustering**).
- **Reinforcement learning:** an agent learns by trial and reward, as in games and robots.

## Key terms
- **Features (X):** the input columns, such as hours studied and attendance
- **Target (y):** what you want to predict, such as the score
- **Model:** the pattern that has been learned
- **Training:** fitting the model to data
- **Prediction:** using the model on new data

## Everyday examples
- Recommendations on YouTube or Netflix
- Fraud detection on card payments
- Spam filters
- Predicting which students might need extra help

## When should you not use ML?
- If simple rules already solve the problem well.
- If you have very little data, or poor-quality data.
- If decisions must be fully explainable, and the model can't be explained.

## Practice
1. For each example above, name the features, the target and the type of learning.
2. Think of an ML problem for a training platform like this one.

=== The scikit-learn workflow ===
**scikit-learn** gives every model the same simple interface.

```python
import pandas as pd
from sklearn.linear_model import LinearRegression

# 1. Data
df = pd.DataFrame({
    "hours": [1, 2, 3, 4, 5, 6, 7, 8],
    "attendance": [60, 65, 70, 75, 80, 85, 90, 95],
    "score": [52, 55, 61, 66, 70, 77, 82, 88],
})
X = df[["hours", "attendance"]]   # the features: a DataFrame (2D)
y = df["score"]                   # the target: a Series (1D)

# 2. Choose a model
model = LinearRegression()

# 3. Fit (train) it
model.fit(X, y)

# 4. Predict
new = pd.DataFrame({"hours": [5.5], "attendance": [82]})
print(model.predict(new))
```

## The pattern every model follows
```python
model = SomeModel(settings)
model.fit(X_train, y_train)
predictions = model.predict(X_new)
model.score(X_test, y_test)
```

Once you know this pattern, you can try dozens of different models with almost no change to your code.

## Common models
- Regression: `LinearRegression`, `DecisionTreeRegressor`, `RandomForestRegressor`
- Classification: `LogisticRegression`, `DecisionTreeClassifier`, `KNeighborsClassifier`
- Clustering: `KMeans`

## Practice
1. Install scikit-learn: `pip install scikit-learn`.
2. Fit the model above and predict the score for 3 new students.
3. Swap in `DecisionTreeRegressor` and compare its predictions.

=== Train and test split ===
A model should be judged on data it has **never seen**. Otherwise, it might simply have memorised the answers.

```python
from sklearn.model_selection import train_test_split

X_train, X_test, y_train, y_test = train_test_split(
    X, y,
    test_size=0.2,        # 20% is kept back for testing
    random_state=42,      # makes the split repeatable
)

print(len(X_train), len(X_test))
```

## Overfitting and underfitting
- **Underfitting:** the model is too simple. It does badly on both the training data and the test data.
- **Overfitting:** the model memorises the training data. It does well there, but badly on the test data.
- The goal is a model that does well on **both**.

```python
model.fit(X_train, y_train)
print("Train score:", model.score(X_train, y_train))
print("Test score:", model.score(X_test, y_test))
```

A large gap between the two scores suggests overfitting.

## Classification: keep the classes balanced
```python
train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)
```

## Cross-validation
This gives a more reliable estimate than a single split:

```python
from sklearn.model_selection import cross_val_score
scores = cross_val_score(model, X, y, cv=5)
print(scores.mean().round(3), scores.std().round(3))
```

## Data leakage
Never let information from the test set leak into training. For example, fit any scaler on the **training** data only.

## Practice
1. Split the `tips` data into train and test sets to predict `tip` from `total_bill` and `size`.
2. Compare the training score with the test score.
3. Run 5-fold cross-validation and report the mean.

=== Linear regression ===
**Linear regression** fits a straight line (or, with more features, a flat plane) through the data:

`prediction = intercept + coef₁ × feature₁ + coef₂ × feature₂ + …`

```python
import seaborn as sns
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split

tips = sns.load_dataset("tips")
X = tips[["total_bill", "size"]]
y = tips["tip"]

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

model = LinearRegression().fit(X_train, y_train)
print("Intercept:", round(model.intercept_, 3))
print(dict(zip(X.columns, model.coef_.round(3))))
```

```output
Intercept: 0.669
{'total_bill': 0.093, 'size': 0.193}
```

## Reading the coefficients
- Each extra $1 on the bill adds about **$0.09** to the tip, if the party size stays the same.
- Each extra person adds about **$0.19**, if the bill stays the same.

## Categorical features
Models need numbers, so turn categories into 0/1 columns:

```python
X = pd.get_dummies(tips[["total_bill", "size", "time", "smoker"]], drop_first=True)
```

## Plotting the predictions against the actual values
```python
import matplotlib.pyplot as plt
pred = model.predict(X_test)
plt.scatter(y_test, pred, alpha=0.6)
plt.plot([0, 10], [0, 10], "--", color="gray")
plt.xlabel("Actual tip")
plt.ylabel("Predicted tip")
plt.show()
```

## Practice
1. Fit the model above, and interpret the coefficients in plain words.
2. Add `time` and `smoker` with `get_dummies`. Does the test score improve?
3. Plot the predicted values against the actual values.

=== Evaluating regression models ===
How good are your predictions?

```python
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
import numpy as np

pred = model.predict(X_test)

mae = mean_absolute_error(y_test, pred)
rmse = np.sqrt(mean_squared_error(y_test, pred))
r2 = r2_score(y_test, pred)

print(f"MAE:  {mae:.2f}")
print(f"RMSE: {rmse:.2f}")
print(f"R²:   {r2:.2f}")
```

## The metrics
- **MAE (mean absolute error):** how far off the predictions are on average, in the same units as the target. It's easy to explain.
- **RMSE (root mean squared error):** like MAE, but it punishes big errors more.
- **R²:** the share of the variation the model explains. `1.0` is perfect, `0` is no better than always guessing the average, and it can even be negative.

## Always compare with a baseline
```python
baseline = np.full(len(y_test), y_train.mean())
print("Baseline MAE:", mean_absolute_error(y_test, baseline).round(2))
```

If your model doesn't beat the baseline, it isn't useful.

## Residuals
The residuals are the actual values minus the predicted ones. They should look like random noise:

```python
residuals = y_test - pred
plt.scatter(pred, residuals, alpha=0.6)
plt.axhline(0, color="gray", linestyle="--")
plt.show()
```

A pattern in the residuals means the model is missing something.

## Comparing models
```python
from sklearn.ensemble import RandomForestRegressor
rf = RandomForestRegressor(random_state=42).fit(X_train, y_train)
print("RF MAE:", mean_absolute_error(y_test, rf.predict(X_test)).round(2))
```

## Practice
1. Calculate the MAE, RMSE and R² for your tips model.
2. Compare the model with the baseline.
3. Try a `RandomForestRegressor`. Which model wins on the test set?

## Week 8 checklist
- I understand the types of ML and the key terms.
- I can use the scikit-learn workflow and split my data properly.
- I can build and evaluate a linear regression model.
