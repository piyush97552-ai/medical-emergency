"""
Trains a simple triage model: Non-urgent / Urgent / Emergency.

IMPORTANT: real patient data is private, so this demo creates SYNTHETIC patients
and labels them with clinical-style rules plus random noise. The model therefore
learns those rules. It is an educational demo, NOT a medical device.
"""
import numpy as np
import joblib
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report

FEATURES = ["age", "heart_rate", "systolic_bp", "oxygen_sat", "temperature",
            "resp_rate", "pain_level", "chest_pain", "breathing_difficulty",
            "confusion", "severe_bleeding"]
LABELS = ["Non-urgent", "Urgent", "Emergency"]

rng = np.random.default_rng(42)


def make_data(n=6000):
    X = np.column_stack([
        rng.integers(1, 95, n),                                   # age
        np.clip(rng.normal(85, 22, n), 35, 190),                  # heart rate (bpm)
        np.clip(rng.normal(122, 22, n), 60, 220),                 # systolic BP (mmHg)
        np.clip(rng.normal(96.5, 3.5, n), 70, 100),               # oxygen saturation (%)
        np.clip(rng.normal(37.0, 0.8, n), 34, 41.5),              # temperature (C)
        np.clip(rng.normal(17, 5, n), 6, 45),                     # respiratory rate
        rng.integers(0, 11, n),                                   # pain 0-10
        rng.random(n) < 0.10,                                     # chest pain
        rng.random(n) < 0.08,                                     # breathing difficulty
        rng.random(n) < 0.04,                                     # confusion
        rng.random(n) < 0.04,                                     # severe bleeding
    ]).astype(float)

    age, hr, sbp, spo2, temp, rr, pain, chest, breath, conf, bleed = X.T
    score = (
        3 * (spo2 < 90) + 1 * ((spo2 >= 90) & (spo2 < 94))
        + 2 * ((hr > 130) | (hr < 45)) + 1 * ((hr > 110) & (hr <= 130))
        + 3 * (sbp < 90) + 2 * (sbp > 180)
        + 1 * (temp > 39.5) + 0.5 * ((temp > 38) & (temp <= 39.5))
        + 2 * ((rr > 28) | (rr < 10)) + 1 * ((rr > 22) & (rr <= 28))
        + 1 * (pain >= 8) + 0.5 * ((pain >= 5) & (pain < 8))
        + 2 * chest + 2 * breath + 3 * conf + 3 * bleed
        + 0.5 * ((age > 75) | (age < 2))
    ) + rng.normal(0, 0.7, n)                                     # noise

    y = np.where(score >= 5, 2, np.where(score >= 2.5, 1, 0))
    return X, y


if __name__ == "__main__":
    X, y = make_data()
    print("Class counts:", {LABELS[i]: int((y == i).sum()) for i in range(3)})

    X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=1, stratify=y)
    model = RandomForestClassifier(n_estimators=200, class_weight="balanced", random_state=1)
    model.fit(X_tr, y_tr)

    print(classification_report(y_te, model.predict(X_te), target_names=LABELS))
    joblib.dump({"model": model, "features": FEATURES, "labels": LABELS}, "model.pkl")
    print("Saved model.pkl")
