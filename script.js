// `docx` is loaded dynamically to avoid CDN 404/CORS issues; fallback provided below.

const startShiftBtn = document.getElementById("startShiftBtn");
const endShiftBtn = document.getElementById("endShiftBtn");
const addEntryBtn = document.getElementById("addEntryBtn");
const exportDocxBtn = document.getElementById("exportDocxBtn");
const exportPdfBtn = document.getElementById("exportPdfBtn");
const progressText = document.getElementById("progressText");
const prioritySelect = document.getElementById("prioritySelect");
const entryList = document.getElementById("entryList");
const shiftStartTimeLabel = document.getElementById("shiftStartTime");
const shiftEndTimeLabel = document.getElementById("shiftEndTime");
const summaryOutput = document.getElementById("summaryOutput");
const handoverOutput = document.getElementById("handoverOutput");

let shiftStarted = false;
let shiftEnded = false;
let shiftStartTime = null;
let shiftEndTime = null;
let progressEntries = [];

startShiftBtn.addEventListener("click", startShift);
endShiftBtn.addEventListener("click", endShift);
addEntryBtn.addEventListener("click", addEntry);
exportDocxBtn.addEventListener("click", exportDocx);
exportPdfBtn.addEventListener("click", exportPdf);

function startShift() {
  shiftStarted = true;
  shiftEnded = false;
  shiftStartTime = new Date();
  shiftEndTime = null;
  progressEntries = [];
  shiftStartTimeLabel.textContent = formatDate(shiftStartTime);
  shiftEndTimeLabel.textContent = "Not ended";
  entryList.innerHTML = "";
  summaryOutput.textContent = "No summary yet.";
  handoverOutput.textContent = "No handover yet.";
  progressText.value = "";
  startShiftBtn.disabled = true;
  endShiftBtn.disabled = false;
  addEntryBtn.disabled = false;
  exportDocxBtn.disabled = true;
  exportPdfBtn.disabled = true;
}

function endShift() {
  if (!shiftStarted || shiftEnded) return;
  shiftEnded = true;
  shiftEndTime = new Date();
  shiftEndTimeLabel.textContent = formatDate(shiftEndTime);
  endShiftBtn.disabled = true;
  addEntryBtn.disabled = true;
  progressText.disabled = true;
  generateReport();
}

function addEntry() {
  if (!shiftStarted || shiftEnded) return;
  const content = progressText.value.trim();
  if (!content) return;
  const timestamp = new Date();
  const priority = parseInt(prioritySelect?.value || "2", 10);
  progressEntries.push({ timestamp, content, priority });
  progressText.value = "";
  renderEntries();
  generateReport();
}

function renderEntries() {
  entryList.innerHTML = "";
  progressEntries.forEach((entry, index) => {
    const item = document.createElement("li");
    const header = document.createElement("div");
    header.style.display = "flex";
    header.style.justifyContent = "space-between";

    const left = document.createElement("div");
    left.className = "entry-time";
    left.textContent = `${index + 1}. ${formatDate(entry.timestamp)}`;

    const badge = document.createElement("div");
    badge.className = `priority-badge priority-${entry.priority}`;
    badge.textContent = priorityLabel(entry.priority);

    header.appendChild(left);
    header.appendChild(badge);

    const text = document.createElement("div");
    text.className = "entry-content";
    text.textContent = entry.content;

    item.appendChild(header);
    item.appendChild(text);
    entryList.appendChild(item);
  });
}

function priorityLabel(n) {
  switch (Number(n)) {
    case 4:
      return "Severe";
    case 3:
      return "High";
    case 2:
      return "Normal";
    default:
      return "Low";
  }
}

function generateReport() {
  const summary = buildSummary();
  const handover = buildHandover();
  summaryOutput.textContent = summary;
  handoverOutput.textContent = handover;
  if (progressEntries.length > 0) {
    exportDocxBtn.disabled = false;
    exportPdfBtn.disabled = false;
  }
}

function buildSummary() {
  if (!shiftStarted) {
    return "Start the shift and add progress entries to generate a summary.";
  }

  const lines = [];
  lines.push(`Shift start: ${formatDate(shiftStartTime)}`);
  lines.push(`Shift end: ${shiftEndTime ? formatDate(shiftEndTime) : "In progress"}`);
  const counts = { 4: 0, 3: 0, 2: 0, 1: 0 };
  progressEntries.forEach((e) => (counts[e.priority] = (counts[e.priority] || 0) + 1));
  lines.push(
    `Entries recorded: ${progressEntries.length} (Severe: ${counts[4]}, High: ${counts[3]}, Normal: ${counts[2]}, Low: ${counts[1]})`
  );
  lines.push("");

  if (progressEntries.length === 0) {
    lines.push("No progress entries were recorded during this shift.");
    return lines.join("\n");
  }

  lines.push("Progress details (sorted by severity):");
  const byPriority = [4, 3, 2, 1];
  byPriority.forEach((p) => {
    const items = progressEntries
      .filter((e) => e.priority === p)
      .sort((a, b) => a.timestamp - b.timestamp);
    if (items.length === 0) return;
    lines.push(`\n  ${priorityLabel(p)}:`);
    items.forEach((entry, idx) => {
      lines.push(`    ${idx + 1}. [${formatTime(entry.timestamp)}] [${priorityLabel(entry.priority)}] ${entry.content}`);
    });
  });
  lines.push("");
  lines.push("Key observations:");
  lines.push(`  - ${extractKeyObservation(progressEntries)}`);
  lines.push(`  - ${progressEntries.length > 1 ? "Progress continues on remaining tasks." : "Keep the next shift focused on the outstanding work."}`);

  return lines.join("\n");
}

function buildHandover() {
  if (!shiftStarted) {
    return "Start a shift and add entries to build a handover summary.";
  }

  const lines = [];
  lines.push("Handover Summary:");
  lines.push(`  • Shift start: ${formatDate(shiftStartTime)}`);
  lines.push(`  • Shift end: ${shiftEndTime ? formatDate(shiftEndTime) : "In progress"}`);
  lines.push("  • Summary of work completed:");
  if (progressEntries.length === 0) {
    lines.push("    - No progress items were recorded.");
  } else {
    const recent = progressEntries
      .slice()
      .sort((a, b) => b.priority - a.priority || b.timestamp - a.timestamp)
      .slice(0, 3);
    recent.forEach((entry) => {
      lines.push(`    - [${formatTime(entry.timestamp)}] [${priorityLabel(entry.priority)}] ${entry.content}`);
    });
  }
  lines.push("");
  lines.push("What to do next:");
  lines.push(`  1. Continue the highest-priority task from this shift: ${extractNextTask(progressEntries)}`);
  lines.push("  2. Review any unresolved items and document blockers clearly.");
  lines.push("  3. Confirm the next deadline or handover point with the next shift owner.");
  lines.push("  4. Share any relevant files, tickets, or environment details before handover.");
  lines.push("");
  lines.push("Important context:");
  lines.push(`  - ${extractImportantContext(progressEntries)}`);

  return lines.join("\n");
}

function extractKeyObservation(entries) {
  if (entries.length === 0) {
    return "No observations available.";
  }
  const candidate = entries[entries.length - 1].content;
  return candidate.length > 80 ? candidate.slice(0, 77) + "..." : candidate;
}

function extractNextTask(entries) {
  if (entries.length === 0) {
    return "Begin with the first item for the next shift.";
  }
  // Prefer highest-priority entries when suggesting the next task
  const highest = entries.reduce((max, e) => Math.max(max, e.priority || 1), 1);
  const candidates = entries.filter((e) => e.priority === highest).slice().reverse();
  for (const entry of candidates) {
    const text = entry.content.toLowerCase();
    if (text.includes("deploy") || text.includes("release") || text.includes("ship")) {
      return "Complete the deployment and confirm the environment is stable.";
    }
    if (text.includes("bug") || text.includes("issue") || text.includes("fix")) {
      return "Resolve the outstanding bug or issue and validate the fix.";
    }
    if (text.includes("review") || text.includes("feedback") || text.includes("approve")) {
      return "Finish the review and update the change list based on comments.";
    }
  }

  // Fall back to the most recent highest-priority entry
  return candidates.length > 0 ? candidates[0].content : entries[entries.length - 1].content;
}

function extractImportantContext(entries) {
  if (entries.length === 0) {
    return "No additional context was provided.";
  }
  return entries.length === 1
    ? entries[0].content
    : `${entries.length} items recorded; focus on the latest updates and unresolved work.`;
}

async function exportDocx() {
  const mod = await loadDocxModule();
  const timestamp = formatFileTimestamp(new Date());
  if (mod && mod.Document && mod.Packer && mod.Paragraph) {
    const { Document, Packer, Paragraph } = mod;
    const summary = buildSummary();
    const handover = buildHandover();
    const paragraphs = [new Paragraph({ text: "Shift Report & Handover", heading: "Title" }), new Paragraph({ text: "" }), new Paragraph({ text: "Summary", heading: "Heading1" })];
    summary.split("\n").forEach((line) => paragraphs.push(new Paragraph({ text: line })));
    paragraphs.push(new Paragraph({ text: "" }));
    paragraphs.push(new Paragraph({ text: "Handover", heading: "Heading1" }));
    handover.split("\n").forEach((line) => paragraphs.push(new Paragraph({ text: line })));

    const doc = new Document({ sections: [{ properties: {}, children: paragraphs }] });
    Packer.toBlob(doc).then((blob) => downloadBlob(blob, `${timestamp} - Report.docx`));
    return;
  }

  // Fallback: export as plain text (.txt)
  const text = `Shift Report & Handover\n\nSummary\n${buildSummary()}\n\nHandover\n${buildHandover()}`;
  const blob = new Blob([text], { type: "text/plain" });
  downloadBlob(blob, `${timestamp} - Report.txt`);
}

async function exportPdf() {
  const loaded = await loadJsPDF();
  if (!loaded || !loaded.jsPDF) {
    alert(
      "PDF export is unavailable because jsPDF failed to load. Try disabling tracking prevention or use a different browser."
    );
    return;
  }
  const { jsPDF } = loaded;
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const lines = [
    "Shift Report & Handover",
    "",
    "Summary",
    ...buildSummary().split("\n"),
    "",
    "Handover",
    ...buildHandover().split("\n"),
  ];

  const margin = 40;
  const lineHeight = 16;
  let y = 50;
  const pageWidth = doc.internal.pageSize.getWidth();
  const maxLineWidth = pageWidth - margin * 2;

  doc.setFontSize(12);
  lines.forEach((line) => {
    const wrapped = doc.splitTextToSize(line, maxLineWidth);
    wrapped.forEach((wrappedLine) => {
      if (y > doc.internal.pageSize.getHeight() - 60) {
        doc.addPage();
        y = 50;
      }
      doc.text(wrappedLine, margin, y);
      y += lineHeight;
    });
  });

  const timestamp = formatFileTimestamp(new Date());
  doc.save(`${timestamp} - Handover.pdf`);
}

function downloadBlob(blob, filename) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  URL.revokeObjectURL(link.href);
  document.body.removeChild(link);
}

function formatDate(date) {
  return date.toLocaleString(undefined, {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatTime(date) {
  return date.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatFileTimestamp(d) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}_${pad(
    d.getHours()
  )}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
}

function loadScript(url) {
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = url;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`Failed to load ${url}`));
    document.head.appendChild(s);
  });
}

async function loadJsPDF() {
  if (window.jspdf) return window.jspdf;
  const candidates = [
    "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js",
    "https://unpkg.com/jspdf@2.5.1/dist/jspdf.umd.min.js"
  ];
  for (const url of candidates) {
    try {
      await loadScript(url);
      if (window.jspdf) return window.jspdf;
    } catch (e) {
      // try next
    }
  }
  return null;
}

async function loadDocxModule() {
  if (window.docxModule) return window.docxModule;
  const candidates = [
    "https://unpkg.com/docx@7.7.0/build/index.mjs",
    "https://cdn.jsdelivr.net/npm/docx@7.7.0/build/index.mjs",
    "https://unpkg.com/docx@7.6.0/build/index.mjs"
  ];
  for (const url of candidates) {
    try {
      const mod = await import(/* @vite-ignore */ url);
      if (mod && (mod.Document || mod.Packer)) {
        window.docxModule = mod;
        return mod;
      }
    } catch (e) {
      // try next
    }
  }
  return null;
}
