// localStorage helpers
export const LS = {
  get(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v ? JSON.parse(v) : fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },
  remove(key) {
    localStorage.removeItem(key);
  },
};

export const encodePassword = (p) => btoa(unescape(encodeURIComponent(p)));

export const CATEGORIES = [
  "Food",
  "Transport",
  "Shopping",
  "Entertainment",
  "Health",
  "Education",
  "Bills",
  "Other",
];

export const CURRENCY_SYMBOL = { INR: "₹", USD: "$", EUR: "€" };

export const KEYS = {
  users: "et_users",
  current: "et_current_user",
  tx: (e) => `et_transactions_${e}`,
  budget: (e) => `et_budget_${e}`,
  settings: (e) => `et_settings_${e}`,
  notif: (e) => `et_notifications_${e}`,
};

export const uid = () =>
  Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

export const fmtMoney = (n, currency = "INR") => {
  const sym = CURRENCY_SYMBOL[currency] || "₹";
  return `${sym}${Math.abs(n).toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
};

export const inSameMonth = (iso, ref = new Date()) => {
  const d = new Date(iso);
  return d.getFullYear() === ref.getFullYear() && d.getMonth() === ref.getMonth();
};

export const greet = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
};
