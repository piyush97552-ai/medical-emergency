# MEDICAL EMERGENCY

A browser-based emergency risk classification and patient triage logging web app built with HTML, CSS, and vanilla JavaScript.

## Features

- **Patient & Vitals Form:** Captures Patient Name, Contact Number, Heart Rate (bpm), Systolic BP (mmHg), Temperature (°C), Severe Chest Pain, Breathing Difficulty, Dizziness / Fainting, and Sudden Weakness / Confusion.
- **Browser Risk Scoring:** Computes a risk probability and classifies cases as **EMERGENCY** or **Non-Emergency** in `script.js`.
- **Sample Critical Case:** Pre-fills critical sample inputs for quick testing.
- **Local Record Storage & CSV Export:** Saves records in browser `localStorage`, displays them in a table, allows clearing saved data, and exports records to `medical_triage_records.csv`.

![Uploading Screenshot 2026-12-02 203455.png…]()


## Project Structure

- `index.html` — Page layout, form inputs, prediction output box, and saved records table.
- `script.js` — Risk prediction logic, `localStorage` persistence, table rendering, sample case loader, and CSV export.
- `css.css` — Styling for the layout, cards, form controls, status badges, and table.

## How to Run

1. Place `index.html`, `script.js`, and `css.css` in the same folder.
2. Open `index.html` in any web browser (or serve the folder with a local static server).

## Disclaimer

This application is an educational and prototyping demo using synthetic weights. It is not a medical device and should not be used for clinical diagnosis or treatment. For real medical emergencies in India, call **112** or **108** immediately.
