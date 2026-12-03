# Emergency Triage Assistant (ML demo)

A small machine-learning project that estimates how urgent a medical situation is
(**Non-urgent / Urgent / Emergency**) from vital signs and symptoms.

> **Demo only.** The model is trained on *synthetic* data created from simple clinical-style rules.
> It is not a medical device and must not be used for real medical decisions.
> In a real emergency, call your local emergency number.

## Run it

```bash
pip install -r requirements.txt
python train_model.py     # creates model.pkl and prints accuracy
python app.py             # starts the server
```

Open http://127.0.0.1:5000

## Project files

| File | Role |
|------|------|
| `train_model.py` | Creates the synthetic dataset, trains the model, saves `model.pkl` |
| `app.py` | Backend: Flask server with a `/predict` API |
| `static/index.html` | Frontend: the form and result display |
| `requirements.txt` | Python packages |

## How it works

**Machine learning (train_model.py)**
1. Generates 6,000 fake patients (age, heart rate, blood pressure, oxygen level, temperature, breathing rate, pain, 4 symptoms).
2. Gives each a danger score using rules (e.g. oxygen below 90% adds 3 points) plus random noise, then labels them Non-urgent, Urgent or Emergency.
3. Trains a Random Forest classifier (200 decision trees that vote) on 80% and tests on 20%.
4. Saves the trained model to `model.pkl`.

**Backend (app.py)**
1. Loads `model.pkl` once when the server starts.
2. `GET /` returns the web page.
3. `POST /predict` receives the form values as JSON, checks they are valid numbers in a sensible range, and asks the model for probabilities for the three levels.
4. Safety rules then override the model: very low oxygen (<85%), very low blood pressure (<80), confusion or severe bleeding always give **Emergency**.
5. Returns JSON: the label, advice text, and the probability of each level.

**Frontend (static/index.html)**
1. Shows a form with number fields and symptom checkboxes.
2. On submit, JavaScript sends the values to `/predict` using `fetch`.
3. Displays the result in a colored card (red, amber or green) with advice and probability bars.
4. Shows a clear message if the input is invalid.

## Customize
- Change the scoring rules or number of patients in `train_model.py`, then run it again.
- Replace the synthetic data with a real, properly approved dataset to build something more realistic.
- Add more inputs by extending `FEATURES` in `train_model.py`, `LIMITS` in `app.py`, and the form in `index.html`.
