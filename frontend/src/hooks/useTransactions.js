import { useCallback, useEffect, useState } from "react";
import { useUser } from "@/context/UserContext.jsx";
import { useToast } from "@/context/ToastContext.jsx";
import { KEYS, LS, inSameMonth, uid } from "@/lib/storage.js";

const defaultBudget = { monthlyLimit: 10000, categoryLimits: {}, history: [] };

export function useTransactions() {
  const { user } = useUser();
  const { push } = useToast();
  const [transactions, setTransactions] = useState([]);
  const [budget, setBudgetState] = useState(defaultBudget);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (!user) return;
    setTransactions(LS.get(KEYS.tx(user.email), []));
    setBudgetState(LS.get(KEYS.budget(user.email), defaultBudget));
    setNotifications(LS.get(KEYS.notif(user.email), []));
  }, [user]);

  const persist = useCallback(
    (next) => {
      if (!user) return;
      LS.set(KEYS.tx(user.email), next);
      setTransactions(next);
    },
    [user]
  );

  const pushNotif = useCallback(
    (level, message) => {
      if (!user) return;
      const n = { id: uid(), level, message, createdAt: new Date().toISOString() };
      const next = [n, ...notifications].slice(0, 50);
      setNotifications(next);
      LS.set(KEYS.notif(user.email), next);
    },
    [notifications, user]
  );

  const checkBudget = useCallback(
    (next) => {
      const monthExpenses = next
        .filter((t) => t.type === "expense" && inSameMonth(t.date))
        .reduce((s, t) => s + t.amount, 0);
      const limit = budget.monthlyLimit || 10000;
      const ratio = monthExpenses / limit;
      if (ratio >= 1) {
        push("danger", "🚨 Budget limit exceeded!");
        pushNotif("danger", `Budget exceeded: spent ${monthExpenses.toFixed(0)} of ${limit.toFixed(0)}`);
      } else if (ratio >= 0.9) {
        push("warn", "⚠️ You've used 90% of your budget. Use money carefully!");
        pushNotif("warn", `Approaching budget: 90%+ of ${limit.toFixed(0)} used`);
      }
    },
    [budget, push, pushNotif]
  );

  const addTransaction = useCallback(
    (t) => {
      const item = { ...t, id: uid(), createdAt: new Date().toISOString() };
      const next = [item, ...transactions];
      persist(next);
      if (t.type === "expense") checkBudget(next);
      push("success", `${t.type === "expense" ? "Expense" : "Income"} added.`);
    },
    [transactions, persist, checkBudget, push]
  );

  const updateTransaction = useCallback(
    (id, patch) => {
      const next = transactions.map((t) => (t.id === id ? { ...t, ...patch } : t));
      persist(next);
    },
    [transactions, persist]
  );

  const deleteTransaction = useCallback(
    (id) => {
      persist(transactions.filter((t) => t.id !== id));
      push("info", "Transaction deleted.");
    },
    [transactions, persist, push]
  );

  const setBudget = useCallback(
    (b) => {
      if (!user) return;
      const next = {
        ...b,
        history: [...(b.history || []), { date: new Date().toISOString(), limit: b.monthlyLimit }].slice(-20),
      };
      LS.set(KEYS.budget(user.email), next);
      setBudgetState(next);
      push("success", "Budget updated.");
    },
    [user, push]
  );

  return {
    transactions,
    budget,
    notifications,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    setBudget,
  };
}
