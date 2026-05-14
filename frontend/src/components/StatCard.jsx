import { useEffect, useRef, useState } from "react";

export function StatCard({ label, value, trend, variant = "default", prefix = "" }) {
  const [shown, setShown] = useState(0);
  const raf = useRef(null);
  useEffect(() => {
    const start = performance.now();
    const from = shown;
    const dur = 700;
    const step = (now) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      setShown(from + (value - from) * eased);
      if (t < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <div className={`glass stat-card ${variant}`}>
      <div className="stat-label">{label}</div>
      <div className="stat-value">
        {prefix}
        {Math.round(shown).toLocaleString()}
      </div>
      {trend && <div className="stat-trend">{trend}</div>}
    </div>
  );
}
