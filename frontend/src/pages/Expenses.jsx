import { useEffect, useMemo, useState } from "react";
import { FiSearch, FiEdit2, FiTrash2, FiPlus, FiSave, FiX } from "react-icons/fi";
import { CATEGORIES, fmtMoney } from "@/lib/storage.js";
import { useTransactions } from "@/hooks/useTransactions.js";
import { useUser } from "@/context/UserContext.jsx";
import CategoryBadge from "@/components/CategoryBadge.jsx";
import EmptyState from "@/components/EmptyState.jsx";
import Modal from "@/components/Modal.jsx";

const PER_PAGE = 10;
const todayISO = () => new Date().toISOString().slice(0, 10);

export default function Expenses() {
  const { transactions, addTransaction, updateTransaction, deleteTransaction } = useTransactions();
  const { settings } = useUser();

  const [form, setForm] = useState({
    amount: "", category: "Food", description: "", date: todayISO(),
    type: "expense", tags: "", recurring: "none",
  });
  const [errors, setErrors] = useState({});
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("all");
  const [filterType, setFilterType] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [sortBy, setSortBy] = useState("date");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [editDraft, setEditDraft] = useState({});
  const [confirmDel, setConfirmDel] = useState(null);
  const [showForm, setShowForm] = useState(true);

  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key.toLowerCase() === "n") {
        setShowForm(true);
        setTimeout(() => document.querySelector("#amt-input")?.focus(), 50);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const submit = (e) => {
    e.preventDefault();
    const errs = {};
    const amt = Number(form.amount);
    if (!form.amount || isNaN(amt) || amt <= 0) errs.amount = "Enter a valid amount.";
    if (!form.date) errs.date = "Pick a date.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    addTransaction({
      amount: amt,
      category: form.category,
      description: form.description.trim(),
      date: form.date,
      type: form.type,
      tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
      recurring: form.recurring,
    });
    setForm({ ...form, amount: "", description: "", tags: "" });
  };

  const filtered = useMemo(() => {
    let list = [...transactions];
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (t) => t.description.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)
      );
    }
    if (filterCat !== "all") list = list.filter((t) => t.category === filterCat);
    if (filterType !== "all") list = list.filter((t) => t.type === filterType);
    if (from) list = list.filter((t) => t.date >= from);
    if (to) list = list.filter((t) => t.date <= to);
    list.sort((a, b) => {
      if (sortBy === "amount") return b.amount - a.amount;
      if (sortBy === "category") return a.category.localeCompare(b.category);
      return b.date.localeCompare(a.date);
    });
    return list;
  }, [transactions, search, filterCat, filterType, from, to, sortBy]);

  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const pageItems = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Expenses</h1>
          <p className="page-sub">
            Add, edit, and organize your transactions. Press <span className="kbd">N</span> to add new.
          </p>
        </div>
      </div>

      {showForm && (
        <div className="glass card mb-20">
          <div className="card-h">
            <div className="card-title">Add transaction</div>
            <div className="toggle-group">
              <button className={form.type === "expense" ? "on" : ""} onClick={() => setForm({ ...form, type: "expense" })}>Expense</button>
              <button className={form.type === "income" ? "on" : ""} onClick={() => setForm({ ...form, type: "income" })}>Income</button>
            </div>
          </div>
          <form className="form-grid" onSubmit={submit}>
            <div className="form-row">
              <div className="field">
                <label>Amount</label>
                <input id="amt-input" type="number" step="0.01" placeholder="0.00" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
                {errors.amount && <span className="err">{errors.amount}</span>}
              </div>
              <div className="field">
                <label>Category</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="field">
                <label>Date</label>
                <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
                {errors.date && <span className="err">{errors.date}</span>}
              </div>
              <div className="field">
                <label>Recurring</label>
                <select value={form.recurring} onChange={(e) => setForm({ ...form, recurring: e.target.value })}>
                  <option value="none">None</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>
            </div>
            <div className="field">
              <label>Description</label>
              <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="e.g. Lunch with team" />
            </div>
            <div className="field">
              <label>Tags (comma separated)</label>
              <input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="work, lunch" />
            </div>
            <button className="btn btn-primary" type="submit"><FiPlus /> Add transaction</button>
          </form>
        </div>
      )}

      <div className="glass card">
        <div className="toolbar">
          <div className="search-input">
            <FiSearch />
            <input placeholder="Search description or category…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
          </div>
          <select className="select-mini" value={filterCat} onChange={(e) => { setFilterCat(e.target.value); setPage(1); }}>
            <option value="all">All categories</option>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select className="select-mini" value={filterType} onChange={(e) => { setFilterType(e.target.value); setPage(1); }}>
            <option value="all">All types</option>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
          <input className="select-mini" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          <input className="select-mini" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          <select className="select-mini" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="date">Sort: Date</option>
            <option value="amount">Sort: Amount</option>
            <option value="category">Sort: Category</option>
          </select>
        </div>

        {pageItems.length === 0 ? (
          <EmptyState title="No transactions match" hint="Try clearing filters or adding a new transaction." />
        ) : (
          <div className="table-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Date</th><th>Description</th><th>Category</th><th>Type</th>
                  <th className="right">Amount</th><th className="right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.map((t) => {
                  const isEdit = editing === t.id;
                  return (
                    <tr key={t.id}>
                      <td>
                        {isEdit ? (
                          <input className="select-mini" type="date" value={editDraft.date ?? t.date} onChange={(e) => setEditDraft({ ...editDraft, date: e.target.value })} />
                        ) : new Date(t.date).toLocaleDateString()}
                      </td>
                      <td>
                        {isEdit ? (
                          <input className="select-mini" value={editDraft.description ?? t.description} onChange={(e) => setEditDraft({ ...editDraft, description: e.target.value })} />
                        ) : (t.description || "—")}
                      </td>
                      <td>
                        {isEdit ? (
                          <select className="select-mini" value={editDraft.category ?? t.category} onChange={(e) => setEditDraft({ ...editDraft, category: e.target.value })}>
                            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                          </select>
                        ) : <CategoryBadge category={t.category} />}
                      </td>
                      <td>
                        <span className={`type-pill ${t.type === "expense" ? "type-expense" : "type-income"}`}>{t.type}</span>
                      </td>
                      <td className={`right ${t.type === "expense" ? "amount-neg" : "amount-pos"}`}>
                        {isEdit ? (
                          <input className="select-mini" type="number" step="0.01" value={editDraft.amount ?? t.amount} onChange={(e) => setEditDraft({ ...editDraft, amount: Number(e.target.value) })} />
                        ) : (
                          <>
                            {t.type === "expense" ? "−" : "+"}{fmtMoney(t.amount, settings.currency)}
                          </>
                        )}
                      </td>
                      <td>
                        <div className="row-actions">
                          {isEdit ? (
                            <>
                              <button className="icon-btn" title="Save" onClick={() => { updateTransaction(t.id, editDraft); setEditing(null); setEditDraft({}); }}>
                                <FiSave />
                              </button>
                              <button className="icon-btn" title="Cancel" onClick={() => { setEditing(null); setEditDraft({}); }}>
                                <FiX />
                              </button>
                            </>
                          ) : (
                            <>
                              <button className="icon-btn" title="Edit" onClick={() => { setEditing(t.id); setEditDraft({}); }}>
                                <FiEdit2 />
                              </button>
                              <button className="icon-btn" title="Delete" onClick={() => setConfirmDel(t.id)}>
                                <FiTrash2 />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {pages > 1 && (
          <div className="pagination">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>‹</button>
            {Array.from({ length: pages }).map((_, i) => (
              <button key={i} className={page === i + 1 ? "on" : ""} onClick={() => setPage(i + 1)}>{i + 1}</button>
            ))}
            <button onClick={() => setPage((p) => Math.min(pages, p + 1))} disabled={page === pages}>›</button>
          </div>
        )}
      </div>

      <Modal open={!!confirmDel} title="Delete transaction?" onClose={() => setConfirmDel(null)}>
        <p>This action cannot be undone.</p>
        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={() => setConfirmDel(null)}>Cancel</button>
          <button className="btn btn-danger" onClick={() => { if (confirmDel) deleteTransaction(confirmDel); setConfirmDel(null); }}>Delete</button>
        </div>
      </Modal>
    </>
  );
}
