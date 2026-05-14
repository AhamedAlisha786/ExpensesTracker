import { useEffect, useMemo, useState } from "react";
import { CATEGORIES, fmtMoney, inSameMonth } from "@/lib/storage.js";
import { useTransactions } from "@/hooks/useTransactions.js";
import { useUser } from "@/context/UserContext.jsx";
import BudgetProgressBar from "@/components/BudgetProgressBar.jsx";
import { fireConfetti } from "@/lib/confetti.js";

export default function BudgetPage() {
  const { transactions, budget, setBudget } = useTransactions();
  const { settings } = useUser();
  const [limit, setLimit] = useState(budget.monthlyLimit || 10000);
  const [catLimits, setCatLimits] = useState(budget.categoryLimits || {});

  useEffect(() => {
    setLimit(budget.monthlyLimit || 10000);
    setCatLimits(budget.categoryLimits || {});
  }, [budget]);

  const monthExpenses = useMemo(
    () => transactions.filter((t) => t.type === "expense" && inSameMonth(t.date)).reduce((s, t) => s + t.amount, 0),
    [transactions]
  );

  const byCat = useMemo(() => {
    const map = {};
    transactions.filter((t) => t.type === "expense" && inSameMonth(t.date))
      .forEach((t) => (map[t.category] = (map[t.category] || 0) + t.amount));
    return map;
  }, [transactions]);

  const save = () => {
    setBudget({ monthlyLimit: limit, categoryLimits: catLimits, history: budget.history });
    if (monthExpenses < limit) fireConfetti();
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Budget</h1>
          <p className="page-sub">Set monthly limits and track your progress.</p>
        </div>
        <button className="btn btn-primary" onClick={save}>Save budget</button>
      </div>

      <div className="glass card mb-20">
        <div className="card-h">
          <div className="card-title">Monthly budget</div>
          <span className="faint">{fmtMoney(monthExpenses, settings.currency)} spent</span>
        </div>
        <div className="form-row">
          <div className="field">
            <label>Total monthly limit</label>
            <input type="number" value={limit} onChange={(e) => setLimit(Number(e.target.value))} />
          </div>
          <div className="field">
            <label>Currency</label>
            <input value={settings.currency} disabled />
          </div>
        </div>
        <div className="mt-20">
          <BudgetProgressBar value={monthExpenses} max={limit} label="Overall progress" />
        </div>
      </div>

      <div className="glass card mb-20">
        <div className="card-title mb-12">Per-category limits</div>
        <div className="form-grid">
          {CATEGORIES.map((c) => {
            const used = byCat[c] || 0;
            const max = catLimits[c] || 0;
            return (
              <div key={c} className="form-row align-end">
                <div className="field">
                  <label>{c}</label>
                  <input
                    type="number"
                    placeholder="No limit"
                    value={catLimits[c] ?? ""}
                    onChange={(e) => setCatLimits({ ...catLimits, [c]: Number(e.target.value) })}
                  />
                </div>
                <div className="field">
                  <label>&nbsp;</label>
                  <BudgetProgressBar value={used} max={max || used || 1} label={`${fmtMoney(used, settings.currency)} used`} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="glass card">
        <div className="card-title mb-12">Budget history</div>
        {budget.history.length === 0 ? (
          <p className="faint">No history yet — save a budget to start tracking.</p>
        ) : (
          <div className="table-wrap">
            <table className="tbl">
              <thead><tr><th>Date</th><th className="right">Limit</th></tr></thead>
              <tbody>
                {budget.history.slice().reverse().map((h, i) => (
                  <tr key={i}>
                    <td>{new Date(h.date).toLocaleString()}</td>
                    <td className="right">{fmtMoney(h.limit, settings.currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
