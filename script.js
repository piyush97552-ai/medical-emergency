const STORAGE_KEY = "medtriage_records_v1";

const form = document.getElementById("triageForm");
const recordsBody = document.getElementById("recordsBody");
const recordCount = document.getElementById("recordCount");
const statusBadge = document.getElementById("statusBadge");
const probText = document.getElementById("probText");
const sampleEmergencyBtn = document.getElementById("sampleEmergencyBtn");
const exportCsvBtn = document.getElementById("exportCsvBtn");
const clearDataBtn = document.getElementById("clearDataBtn");

const dashTotalCount = document.getElementById("dashTotalCount");
const dashCriticalCount = document.getElementById("dashCriticalCount");
const dashStandardCount = document.getElementById("dashStandardCount");
const dashAvgTemp = document.getElementById("dashAvgTemp");
const dashLatestSummary = document.getElementById("dashLatestSummary");

function loadRecords() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error("Failed to read records from localStorage:", err);
    return [];
  }
}

function saveRecords(records) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch (err) {
    console.error("Failed to save records to localStorage:", err);
  }
}

function calculateRisk(data) {
  let score = 0;

  if (data.chestPain === "1") score += 35;
  if (data.breathing === "1") score += 30;
  if (data.neuroSymptom === "1") score += 30;
  if (data.dizziness === "1") score += 15;

  const temp = Number(data.temp);
  if (temp >= 39.5 || temp <= 35.0) score += 20;
  else if (temp >= 38.0) score += 10;

  const age = Number(data.age);
  if (age >= 65 || age <= 5) score += 10;

  score = Math.min(100, score);

  let classification = "Low Risk";
  if (score >= 60) classification = "Critical Risk";
  else if (score >= 30) classification = "Moderate Risk";

  return { score, classification };
}

function renderResult(record) {
  statusBadge.textContent = record.classification;
  probText.textContent = `${record.patientName} (${record.age}y) — Risk Score: ${record.score}/100`;
}

function renderDashboard(records) {
  const total = records.length;
  dashTotalCount.textContent = String(total);
  recordCount.textContent = String(total);

  if (total === 0) {
    dashCriticalCount.textContent = "0";
    dashStandardCount.textContent = "0";
    dashAvgTemp.textContent = "-- °C";
    dashLatestSummary.textContent = "Latest case: None recorded yet.";
    return;
  }

  const critical = records.filter(
    (r) => r.classification === "Critical Risk" || r.classification === "High Risk"
  ).length;
  const standard = total - critical;

  const avgTemp = (
    records.reduce((sum, r) => sum + Number(r.temp || 0), 0) / total
  ).toFixed(1);

  const latest = records[0];

  dashCriticalCount.textContent = String(critical);
  dashStandardCount.textContent = String(standard);
  dashAvgTemp.textContent = `${avgTemp} °C`;
  dashLatestSummary.textContent = `Latest case: ${latest.patientName} — ${latest.classification} (${latest.score}/100) at ${latest.time}`;
}

function createCell(text) {
  const td = document.createElement("td");
  td.textContent = text ?? "";
  return td;
}

function renderTable(records) {
  recordsBody.innerHTML = "";

  records.forEach((rec) => {
    const tr = document.createElement("tr");
    tr.appendChild(createCell(rec.time));
    tr.appendChild(createCell(rec.patientName));
    tr.appendChild(createCell(rec.age));
    tr.appendChild(createCell(rec.gender));
    tr.appendChild(createCell(rec.bloodGroup));
    tr.appendChild(createCell(rec.address));
    tr.appendChild(createCell(rec.phone));
    tr.appendChild(createCell(`${rec.temp} °C`));
    tr.appendChild(createCell(rec.chestPain === "1" ? "Yes" : "No"));
    tr.appendChild(createCell(rec.breathing === "1" ? "Yes" : "No"));
    tr.appendChild(createCell(rec.dizziness === "1" ? "Yes" : "No"));
    tr.appendChild(createCell(rec.neuroSymptom === "1" ? "Yes" : "No"));
    tr.appendChild(createCell(rec.comments));
    tr.appendChild(createCell(rec.classification));
    tr.appendChild(createCell(`${rec.score}/100`));
    recordsBody.appendChild(tr);
  });
}

function refreshUI() {
  const records = loadRecords();
  renderTable(records);
  renderDashboard(records);
}

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const rawData = {
    time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    patientName: document.getElementById("patientName").value.trim(),
    age: document.getElementById("patientAge").value.trim(),
    gender: document.getElementById("gender").value,
    bloodGroup: document.getElementById("bloodGroup").value,
    address: document.getElementById("patientAddress").value.trim(),
    phone: document.getElementById("patientPhone").value.trim(),
    temp: document.getElementById("temp").value.trim(),
    chestPain: document.getElementById("chestPain").value,
    breathing: document.getElementById("breathing").value,
    dizziness: document.getElementById("dizziness").value,
    neuroSymptom: document.getElementById("neuroSymptom").value,
    comments: document.getElementById("additionalComments").value.trim(),
  };

  const { score, classification } = calculateRisk(rawData);
  const record = { ...rawData, score, classification };

  const records = loadRecords();
  records.unshift(record);
  saveRecords(records);

  renderResult(record);
  refreshUI();
  form.reset();
  document.getElementById("temp").value = "37.0";
});

sampleEmergencyBtn.addEventListener("click", () => {
  document.getElementById("patientName").value = "Rohan Kulkarni";
  document.getElementById("patientAge").value = "62";
  document.getElementById("gender").value = "Male";
  document.getElementById("bloodGroup").value = "O+";
  document.getElementById("patientAddress").value = "42 MG Road, Pune";
  document.getElementById("patientPhone").value = "9876543210";
  document.getElementById("temp").value = "39.2";
  document.getElementById("chestPain").value = "1";
  document.getElementById("breathing").value = "1";
  document.getElementById("dizziness").value = "1";
  document.getElementById("neuroSymptom").value = "0";
  document.getElementById("additionalComments").value =
    "Sudden chest tightness radiating to left arm; history of hypertension.";
});

clearDataBtn.addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  statusBadge.textContent = "Awaiting Input";
  probText.textContent = "Submit patient details to assess risk.";
  refreshUI();
});

exportCsvBtn.addEventListener("click", () => {
  const records = loadRecords();
  if (!records.length) return;

  const headers = [
    "Time", "Patient Name", "Age", "Gender", "Blood Group", "Address",
    "Contact Number", "Temperature", "Chest Pain", "Breathing",
    "Dizziness", "Weakness / Confusion", "Additional Comments",
    "Risk Classification", "Risk Score"
  ];

  const rows = records.map((r) => [
    r.time, r.patientName, r.age, r.gender, r.bloodGroup, r.address,
    r.phone, r.temp, r.chestPain === "1" ? "Yes" : "No",
    r.breathing === "1" ? "Yes" : "No", r.dizziness === "1" ? "Yes" : "No",
    r.neuroSymptom === "1" ? "Yes" : "No", r.comments, r.classification, r.score
  ]);

  const csvContent = [headers, ...rows]
    .map((row) =>
      row.map((val) => `"${String(val ?? "").replace(/"/g, '""')}"`).join(",")
    )
    .join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "medtriage_records.csv";
  a.click();
  URL.revokeObjectURL(url);
});

refreshUI();