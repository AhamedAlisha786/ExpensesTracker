import { useMemo } from "react";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { useTransactions } from "@/hooks/useTransactions.js";
import { useUser } from "@/context/UserContext.jsx";
import { fmtMoney } from "@/lib/storage.js";
import ChartCard from "@/components/ChartCard.jsx";
import { StatCard } from "@/components/StatCard.jsx";

const CAT_COLORS = {
  Food: "#FF7A59", Transport: "#4F8BFF", Shopping: "#C77DFF",
  Entertainment: "#FFD166", Health: "#22D3A6", Education: "#00D4FF",
  Bills: "#FF4D6D", Other: "#9AA3BD",
};

export default function Analytics() {
  const { transactions } = useTransactions();
  const { settings } = useUser();
  const sym = settings.currency === "USD" ? "$" : settings.currency === "EUR" ? "€" : "₹";

  const monthly = useMemo(() => {
    const arr = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      const label = d.toLocaleDateString(undefined, { month: "short" });
      const spend = transactions
        .filter((t) => {
          const dt = new Date(t.date);
          return t.type === "expense" && `${dt.getFullYear()}-${dt.getMonth()}` === key;
        })
        .reduce((s, t) => s + t.amount, 0);
      const income = transactions
        .filter((t) => {
          const dt = new Date(t.date);
          return t.type === "income" && `${dt.getFullYear()}-${dt.getMonth()}` === key;
        })
        .reduce((s, t) => s + t.amount, 0);
      arr.push({ month: label, spend, income });
    }
    return arr;
  }, [transactions]);

  const weekly = useMemo(() => {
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

  const pie = useMemo(() => {
    const map = {};
    transactions.filter((t) => t.type === "expense").forEach((t) => (map[t.category] = (map[t.category] || 0) + t.amount));
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [transactions]);

  const summary = useMemo(() => {
    const ex = transactions.filter((t) => t.type === "expense");
    if (ex.length === 0) return { topDay: "—", topCat: "—", avg: 0 };
    const dayMap = {};
    const catMap = {};
    ex.forEach((t) => {
      dayMap[t.date] = (dayMap[t.date] || 0) + t.amount;
      catMap[t.category] = (catMap[t.category] || 0) + t.amount;
    });
    const topDay = Object.entries(dayMap).sort((a, b) => b[1] - a[1])[0];
    const topCat = Object.entries(catMap).sort((a, b) => b[1] - a[1])[0];
    const total = ex.reduce((s, t) => s + t.amount, 0);
    const avg = total / Math.max(1, Object.keys(dayMap).length);
    return { topDay: `${new Date(topDay[0]).toLocaleDateString()} (${sym}${topDay[1].toFixed(0)})`, topCat: topCat[0], avg };
  }, [transactions, sym]);

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Analytics</h1>
          <p className="page-sub">Insights into your spending patterns and financial health.</p>
        </div>
      </div>

      <div className="stat-grid">
        <StatCard label="Avg daily spend" value={Math.round(summary.avg)} prefix={sym} />
        <StatCard label="Top category" value={0} prefix="" trend={summary.topCat} variant="gold" />
        <StatCard label="Highest day" value={0} prefix="" trend={summary.topDay} variant="danger" />
        <StatCard label="Transactions" value={transactions.length} variant="success" />
      </div>

      <div className="chart-grid">
        <ChartCard title="Monthly spending trend">
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={monthly}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="month" stroke="#6A7392" fontSize={12} />
              <YAxis stroke="#6A7392" fontSize={12} />
              <Tooltip formatter={(v) => fmtMoney(v, settings.currency)} />
              <Line type="monotone" dataKey="spend" stroke="#00D4FF" strokeWidth={3} dot={{ r: 4, fill: "#00D4FF" }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Spending by category">
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={pie} dataKey="value" innerRadius={55} outerRadius={100} paddingAngle={3}>
                {pie.map((d) => <Cell key={d.name} fill={CAT_COLORS[d.name] || "#9AA3BD"} stroke="none" />)}
              </Pie>
              <Tooltip formatter={(v) => fmtMoney(v, settings.currency)} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="chart-grid-2">
        <ChartCard title="Weekly expenses">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={weekly}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="day" stroke="#6A7392" fontSize={12} />
              <YAxis stroke="#6A7392" fontSize={12} />
              <Tooltip formatter={(v) => fmtMoney(v, settings.currency)} />
              <Bar dataKey="spend" radius={[8, 8, 0, 0]} fill="#FFD700" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Income vs Expenses">
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={monthly}>
              <defs>
                <linearGradient id="incArea" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#22D3A6" stopOpacity={0.6} />
                  <stop offset="100%" stopColor="#22D3A6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="expArea" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#FF4D6D" stopOpacity={0.6} />
                  <stop offset="100%" stopColor="#FF4D6D" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="month" stroke="#6A7392" fontSize={12} />
              <YAxis stroke="#6A7392" fontSize={12} />
              <Tooltip formatter={(v) => fmtMoney(v, settings.currency)} />
              <Area type="monotone" dataKey="income" stroke="#22D3A6" fill="url(#incArea)" strokeWidth={2} />
              <Area type="monotone" dataKey="spend" stroke="#FF4D6D" fill="url(#expArea)" strokeWidth={2} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </>
  );
}
