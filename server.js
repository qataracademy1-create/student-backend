// server.js
import express from "express";
import cors from "cors";

const app = express();

// ———————————————————————————
// CORS settings
// في البداية خلّيها مفتوحة للجميع (تقدر تضيف دومينك بعدين)
app.use(cors());

// ———————————————————————————
// إعداد Google Sheet
// لازم الشيت يكون "Anyone with the link: Viewer"
const SHEET_ID = process.env.SHEET_ID || "1TdnPlYUXO62UTd3uahx8AiXOqTHy9aPw1Ozn0kfndBU";
const GID = process.env.GID || "0"; 
const CSV_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv&gid=${GID}`;

// ———————————————————————————
// Parse CSV manually
function parseCSV(text) {
  const rows = [];
  let row = [];
  let cur = "";
  let insideQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') {
      if (insideQuotes && text[i + 1] === '"') {
        cur += '"'; i++;
      } else {
        insideQuotes = !insideQuotes;
      }
    } else if (c === ',' && !insideQuotes) {
      row.push(cur.trim());
      cur = "";
    } else if ((c === '\n' || c === '\r') && !insideQuotes) {
      if (cur.length || row.length) {
        row.push(cur.trim());
        rows.push(row);
        row = [];
        cur = "";
      }
      if (c === '\r' && text[i + 1] === '\n') i++;
    } else {
      cur += c;
    }
  }
  if (cur.length || row.length) {
    row.push(cur.trim());
    rows.push(row);
  }
  return rows;
}

// ———————————————————————————
// Helpers
function monthFromDate(dateStr) {
  if (!dateStr) return null;
  if (dateStr.includes("/") || dateStr.includes("-")) {
    const sep = dateStr.includes("/") ? "/" : "-";
    const parts = dateStr.split(sep);
    if (parts.length >= 3) {
      if (parts[0].length === 4) return parseInt(parts[1], 10) || null; // YYYY/MM/DD
      else return parseInt(parts[1], 10) || null; // DD/MM/YYYY
    }
  }
  return null;
}

// ———————————————————————————
// Health check
app.get("/health", (req, res) => {
  res.json({ ok: true, uptime: process.uptime() });
});

// ———————————————————————————
// /students endpoint
app.get("/students", async (req, res) => {
  try {
    const response = await fetch(CSV_URL);
    if (!response.ok) {
      return res.status(502).json({ error: "Failed to fetch sheet CSV" });
    }
    const csvText = await response.text();
    const table = parseCSV(csvText);

    if (!table.length) return res.json([]);

    const rows = table.slice(1).filter(r => r.length >= 1 && (r[0] ?? "").toString().trim() !== "");

    // optional filters
    const { code, month } = req.query;
    let filtered = rows;

    if (code) {
      const codeLower = code.toString().toLowerCase();
      filtered = filtered.filter(r => (r[0] ?? "").toString().toLowerCase().includes(codeLower));
    }
    if (month) {
      filtered = filtered.filter(r => {
        const m = monthFromDate(r[4]);
        return m === parseInt(month, 10);
      });
    }

    res.set("Cache-Control", "public, max-age=60");
    return res.json(filtered);
  } catch (err) {
    console.error("Error in /students:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// ———————————————————————————
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Backend running on port ${PORT}`);
});
