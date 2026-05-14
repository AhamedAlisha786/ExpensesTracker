import { useRef, useState } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { FiDownload, FiFileText, FiUpload } from "react-icons/fi";
import { useTransactions } from "@/hooks/useTransactions.js";
import { useUser } from "@/context/UserContext.jsx";
import { CATEGORIES, CURRENCY_SYMBOL, fmtMoney, uid } from "@/lib/storage.js";
import { useToast } from "@/context/ToastContext.jsx";

export default function Reports() {
  const { transactions, addTransaction } = useTransactions();
  const { user, settings, setSettings } = useUser();
  const { push } = useToast();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const fileRef = useRef(null);

  const filtered = transactions.filter(
    (t) => (!from || t.date >= from) && (!to || t.date <= to)
  );

  const totals = filtered.reduce(
    (acc, t) => {
      if (t.type === "expense") acc.exp += t.amount;
      else acc.inc += t.amount;
      return acc;
    },
    { exp: 0, inc: 0 }
  );

  const sym = CURRENCY_SYMBOL[settings.currency];

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFillColor(10, 14, 26);
    doc.rect(0, 0, 210, 30, "F");
    doc.setTextColor(0, 212, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.text("Lumen — Expenses Report", 14, 18);
    doc.setTextColor(154, 163, 189);
    doc.setFontSize(10);
    doc.text(`User: ${user?.name || "—"}   Email: ${user?.email || "—"}`, 14, 26);

    doc.setTextColor(20, 20, 20);
    doc.setFontSize(11);
    const range = `Period: ${from || "all-time"} → ${to || "today"}`;
    doc.text(range, 14, 40);

    autoTable(doc, {
      startY: 46,
      head: [["Summary", "Amount"]],
      body: [
        ["Total Income", `${sym}${totals.inc.toFixed(2)}`],
        ["Total Expenses", `${sym}${totals.exp.toFixed(2)}`],
        ["Net Balance", `${sym}${(totals.inc - totals.exp).toFixed(2)}`],
      ],
      theme: "grid",
      headStyles: { fillColor: [0, 212, 255], textColor: 10 },
    });

    const catMap = {};
    filtered.filter((t) => t.type === "expense").forEach((t) => (catMap[t.category] = (catMap[t.category] || 0) + t.amount));
    autoTable(doc, {
      head: [["Category", "Amount"]],
      body: Object.entries(catMap).map(([c, v]) => [c, `${sym}${v.toFixed(2)}`]),
      theme: "striped",
      headStyles: { fillColor: [255, 215, 0], textColor: 10 },
    });

    autoTable(doc, {
      head: [["Date", "Description", "Category", "Type", "Amount"]],
      body: filtered.map((t) => [
        t.date,
        t.description || "—",
        t.category,
        t.type,
        `${t.type === "expense" ? "-" : "+"}${sym}${t.amount.toFixed(2)}`,
      ]),
      theme: "grid",
      headStyles: { fillColor: [0, 212, 255], textColor: 10 },
      styles: { fontSize: 9 },
    });

    doc.save(`lumen_report_${Date.now()}.pdf`);
    push("success", "PDF report generated.");
  };

  const exportCSV = () => {
    const rows = [
      ["Date", "Description", "Category", "Amount", "Type", "Tags"],
      ...filtered.map((t) => [t.date, t.description, t.category, t.amount, t.type, (t.tags || []).join("|")]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "expenses_report.csv";
    a.click();
    URL.revokeObjectURL(url);
    push("success", "CSV exported.");
  };

  const importCSV = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "");
      const lines = text.split(/\r?\n/).filter(Boolean);
      const [header, ...rows] = lines;
      const cols = header.split(",").map((s) => s.replace(/"/g, "").trim().toLowerCase());
      let n = 0;
      rows.forEach((line) => {
        const cells = line.match(/("([^"]|"")*"|[^,]+)/g)?.map((c) => c.replace(/^"|"$/g, "").replace(/""/g, '"')) || [];
        const obj = {};
        cols.forEach((c, i) => (obj[c] = cells[i] || ""));
        const amount = Number(obj.amount);
        if (!amount || isNaN(amount)) return;
        const type = obj.type === "income" ? "income" : "expense";
        const category = CATEGORIES.includes(obj.category) ? obj.category : "Other";
        addTransaction({
          amount,
          category,
          description: obj.description || "",
          date: obj.date || new Date().toISOString().slice(0, 10),
          type,
          tags: obj.tags ? obj.tags.split("|").filter(Boolean) : [],
          recurring: "none",
        });
        n++;
      });
      push("success", `Imported ${n} transactions.`);
      if (fileRef.current) fileRef.current.value = "";
      void uid;
    };
    reader.readAsText(file);
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Reports</h1>
          <p className="page-sub">Export, import, and customize how you view your money.</p>
        </div>
      </div>

      <div className="glass card mb-20">
        <div className="card-title mb-12">Date range</div>
        <div className="form-row">
          <div className="field">
            <label>From</label>
            <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div className="field">
            <label>To</label>
            <input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
        </div>
        <p className="faint mt-12">{filtered.length} transactions in range • Net {fmtMoney(totals.inc - totals.exp, settings.currency)}</p>
      </div>

      <div className="chart-grid-2">
        <div className="glass card">
          <div className="card-title mb-12">PDF Report</div>
          <p>Generate a styled PDF with summary, categories, and full transaction list.</p>
          <button className="btn btn-primary mt-16" onClick={exportPDF}><FiFileText /> Download PDF Report</button>
        </div>

        <div className="glass card">
          <div className="card-title mb-12">CSV Export / Import</div>
          <p>Export transactions to CSV, or bulk-import from a CSV file.</p>
          <div className="row mt-16 wrap-row">
            <button className="btn btn-gold" onClick={exportCSV}><FiDownload /> Export CSV</button>
            <label className="btn btn-ghost">
              <FiUpload /> Import CSV
              <input ref={fileRef} type="file" accept=".csv" onChange={importCSV} hidden />
            </label>
          </div>
        </div>
      </div>

      <div className="glass card mt-20">
        <div className="card-title mb-12">Settings</div>
        <div className="form-row">
          <div className="field">
            <label>Currency</label>
            <select value={settings.currency} onChange={(e) => setSettings({ ...settings, currency: e.target.value })}>
              <option value="INR">₹ INR</option>
              <option value="USD">$ USD</option>
              <option value="EUR">€ EUR</option>
            </select>
          </div>
          <div className="field">
            <label>Theme</label>
            <select value={settings.theme} onChange={(e) => setSettings({ ...settings, theme: e.target.value })}>
              <option value="dark">Dark (default)</option>
              <option value="light">Light</option>
            </select>
          </div>
        </div>
      </div>
    </>
  );
}
