import { useMemo } from "react";
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from "recharts";
import { useUser } from "@/context/UserContext.jsx";
import { useTransactions } from "@/hooks/useTransactions.js";
import { CURRENCY_SYMBOL, fmtMoney, greet, inSameMonth } from "@/lib/storage.js";
import { StatCard } from "@/components/StatCard.jsx";
import AlertBanner from "@/components/AlertBanner.jsx";
import CategoryBadge from "@/components/CategoryBadge.jsx";
import ChartCard from "@/components/ChartCard.jsx";
import EmptyState from "@/components/EmptyState.jsx";
import { Link } from "react-router-dom";

const CAT_COLORS = {
  Food: "#FF7A59", Transport: "#4F8BFF", Shopping: "#C77DFF",
  Entertainment: "#FFD166", Health: "#22D3A6", Education: "#00D4FF",
  Bills: "#FF4D6D", Other: "#9AA3BD",
};

export default function Dashboard() {
  const { user, settings } = useUser();
  const { transactions, budget } = useTransactions();
  const sym = CURRENCY_SYMBOL[settings.currency];

  const stats = useMemo(() => {
    const month = transactions.filter((t) => inSameMonth(t.date));
    const expenses = month.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    const income = month.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
    return { expenses, income, balance: income - expenses, remaining: (budget.monthlyLimit || 0) - expenses };
  }, [transactions, budget]);

  const ratio = budget.monthlyLimit ? stats.expenses / budget.monthlyLimit : 0;

  const pieData = useMemo(() => {
    const map = {};
    transactions
      .filter((t) => t.type === "expense" && inSameMonth(t.date))
      .forEach((t) => (map[t.category] = (map[t.category] || 0) + t.amount));
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [transactions]);

  const barData = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const spend = transactions
        .filter((t) => t.type === "expense" && t.date === key)
        .reduce((s, t) => s + t.amount, 0);
      days.push({ day: d.toLocaleDateString(undefined, { weekday: "short" }), spend });
    }
    return days;
  }, [transactions]);

  const recent = useMemo(() => transactions.slice(0, 5), [transactions]);

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            {greet()}, {user?.name?.split(" ")[0]} 👋
          </h1>
          <p className="page-sub">Here's your financial snapshot for this month.</p>
        </div>
        <Link to="/expenses" className="btn btn-primary">+ Add transaction</Link>
      </div>

      {ratio >= 1 && <AlertBanner level="danger" message="🚨 Budget Exceeded! You have overspent your budget." />}
      {ratio >= 0.9 && ratio < 1 && (
        <AlertBanner level="warn" message="⚠️ Warning: You are approaching your budget limit! Please use money carefully." />
      )}

      <div className="stat-grid">
        <StatCard label="Total Balance" value={stats.balance} prefix={sym} variant={stats.balance >= 0 ? "success" : "danger"} />
        <StatCard label="Expenses (Month)" value={stats.expenses} prefix={sym} variant="danger" />
        <StatCard label="Income (Month)" value={stats.income} prefix={sym} variant="success" />
        <StatCard label="Budget Remaining" value={Math.max(0, stats.remaining)} prefix={sym} variant="gold" />
      </div>

      <div className="chart-grid">
        <ChartCard title="Last 7 days spending">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={barData}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="day" stroke="#6A7392" fontSize={12} />
              <YAxis stroke="#6A7392" fontSize={12} />
              <Tooltip cursor={{ fill: "rgba(0,212,255,0.06)" }} formatter={(v) => fmtMoney(v, settings.currency)} />
              <Bar dataKey="spend" radius={[8, 8, 0, 0]} fill="url(#cyanGrad)" />
              <defs>
                <linearGradient id="cyanGrad" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#00D4FF" />
                  <stop offset="100%" stopColor="#4F8BFF" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Category breakdown">
          {pieData.length === 0 ? (
            <EmptyState title="No expenses yet" hint="Add your first expense to see insights." />
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={pieData} dataKey="value" innerRadius={60} outerRadius={95} paddingAngle={3}>
                  {pieData.map((d) => (
                    <Cell key={d.name} fill={CAT_COLORS[d.name] || "#9AA3BD"} stroke="none" />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => fmtMoney(v, settings.currency)} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      <div className="glass card">
        <div className="card-h">
          <div className="card-title">Recent transactions</div>
          <Link to="/expenses" className="btn btn-ghost btn-sm">View all</Link>
        </div>
        {recent.length === 0 ? (
          <EmptyState title="No transactions yet" hint="Start by adding your first expense or income." />
        ) : (
          <div className="table-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Date</th><th>Description</th><th>Category</th><th className="right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((t) => (
                  <tr key={t.id}>
                    <td>{new Date(t.date).toLocaleDateString()}</td>
                    <td>{t.description || "—"}</td>
                    <td><CategoryBadge category={t.category} /></td>
                    <td className={`right ${t.type === "expense" ? "amount-neg" : "amount-pos"}`}>
                      {t.type === "expense" ? "−" : "+"}{fmtMoney(t.amount, settings.currency)}
                    </td>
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
