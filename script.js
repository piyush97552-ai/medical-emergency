const STORAGE_KEY = "medtriage_saved_records_v2";

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function csvEscape(value) {
  const str = String(value ?? "");
  return `"${str.replace(/"/g, '""')}"`;
}

function predictEmergency(vitals) {
  const { hr, bp, temp, chestPain, breathing, dizziness, neuroSymptom } = vitals;

  let z = -3.2;
  if (hr > 125) z += (hr - 125) * 0.08;
  if (hr < 50) z += (50 - hr) * 0.12;
  if (bp < 90) z += (90 - bp) * 0.14;
  if (bp > 180) z += (bp - 180) * 0.09;
  if (temp >= 39.5) z += (temp - 39.0) * 1.4;
  z += chestPain * 2.1;
  z += breathing * 2.2;
  z += dizziness * 1.6;
  z += neuroSymptom * 2.3;

  const probability = 1 / (1 + Math.exp(-z));
  const isEmergency = probability >= 0.5 ? 1 : 0;
  return { isEmergency, probability };
}

function loadRecords() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error("Failed to load records from localStorage:", err);
    return [];
  }
}

function saveRecords(records) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    return true;
  } catch (err) {
    console.error("Failed to save records to localStorage:", err);
    return false;
  }
}

function renderTable() {
  const records = loadRecords();
  const tbody = document.getElementById("recordsBody");
  const countEl = document.getElementById("recordCount");
  if (countEl) countEl.textContent = records.length;

  if (!tbody) return;

  if (records.length === 0) {
    tbody.innerHTML = `<tr><td colspan="12" class="empty-msg">No records saved yet. Submit a patient case above.</td></tr>`;
    return;
  }

  tbody.innerHTML = records
    .slice()
    .reverse()
    .map(
      (r) => `
      <tr>
        <td>${escapeHtml(r.timestamp)}</td>
        <td>${escapeHtml(r.patientName || "—")}</td>
        <td>${escapeHtml(r.patientPhone || "—")}</td>
        <td>${escapeHtml(r.hr)} bpm</td>
        <td>${escapeHtml(r.bp)} mmHg</td>
        <td>${escapeHtml(r.temp)}°C</td>
        <td>${r.chestPain ? "Yes" : "No"}</td>
        <td>${r.breathing ? "Yes" : "No"}</td>
        <td>${r.dizziness ? "Yes" : "No"}</td>
        <td>${r.neuroSymptom ? "Yes" : "No"}</td>
        <td><span class="pill ${r.isEmergency ? "pill-emg" : "pill-ok"}">${r.isEmergency ? "EMERGENCY" : "Non-Emergency"}</span></td>
        <td>${(Number(r.probability) * 100).toFixed(1)}%</td>
      </tr>
    `
    )
    .join("");
}

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("triageForm");
  const sampleBtn = document.getElementById("sampleEmergencyBtn");
  const exportBtn = document.getElementById("exportCsvBtn");
  const clearBtn = document.getElementById("clearDataBtn");

  if (!form) {
    console.error("Form #triageForm not found.");
    return;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const patientName = document.getElementById("patientName").value.trim();
    const patientPhone = document.getElementById("patientPhone").value.trim();

    const vitals = {
      hr: Number(document.getElementById("hr").value),
      bp: Number(document.getElementById("bp").value),
      temp: Number(document.getElementById("temp").value),
      chestPain: Number(document.getElementById("chestPain").value),
      breathing: Number(document.getElementById("breathing").value),
      dizziness: Number(document.getElementById("dizziness").value),
      neuroSymptom: Number(document.getElementById("neuroSymptom").value),
    };

    const { isEmergency, probability } = predictEmergency(vitals);

    const box = document.getElementById("resultBox");
    const badge = document.getElementById("statusBadge");
    const probText = document.getElementById("probText");

    const records = loadRecords();
    records.push({
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
      patientName,
      patientPhone,
      ...vitals,
      isEmergency,
      probability: Number(probability.toFixed(4)),
    });

    const saved = saveRecords(records);
    renderTable();

    box.className = "result-box " + (isEmergency ? "emergency" : "normal");
    badge.textContent = isEmergency ? "MEDICAL EMERGENCY" : "NON-EMERGENCY";
    probText.textContent = saved
      ? `Estimated Emergency Risk Score for ${patientName}: ${(probability * 100).toFixed(1)}% (Record saved)`
      : `Estimated Emergency Risk Score for ${patientName}: ${(probability * 100).toFixed(1)}% (Warning: Could not save to browser storage)`;
  });

  sampleBtn?.addEventListener("click", () => {
    document.getElementById("patientName").value = "Rohan Kulkarni";
    document.getElementById("patientPhone").value = "9820112233";
    document.getElementById("hr").value = 142;
    document.getElementById("bp").value = 165;
    document.getElementById("temp").value = 38.2;
    document.getElementById("chestPain").value = "1";
    document.getElementById("breathing").value = "1";
    document.getElementById("dizziness").value = "1";
    document.getElementById("neuroSymptom").value = "1";
  });

  exportBtn?.addEventListener("click", () => {
    const records = loadRecords();
    if (!records.length) {
      alert("No saved records to export yet.");
      return;
    }

    const headers = [
      "timestamp",
      "patient_name",
      "contact_number",
      "heart_rate",
      "systolic_bp",
      "temperature_c",
      "severe_chest_pain",
      "breathing_difficulty",
      "dizziness_fainting",
      "sudden_weakness_confusion",
      "is_emergency",
      "risk_probability",
    ];

    const rows = records.map((r) =>
      [
        csvEscape(r.timestamp),
        csvEscape(r.patientName),
        csvEscape(r.patientPhone),
        r.hr,
        r.bp,
        r.temp,
        r.chestPain,
        r.breathing,
        r.dizziness,
        r.neuroSymptom,
        r.isEmergency,
        r.probability,
      ].join(",")
    );

    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "medical_triage_records.csv";
    link.click();
    URL.revokeObjectURL(url);
  });

  clearBtn?.addEventListener("click", () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (err) {
      console.error("Failed to clear localStorage:", err);
    }
    renderTable();
  });

  renderTable();
});