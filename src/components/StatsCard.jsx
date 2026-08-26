import { useEffect, useRef, useState } from "react";
import { TrendingUp, TrendingDown } from "lucide-react";
import { animateValue } from "../utils/helpers.js";

/**
 * @param {{label:string, value:number, suffix?:string, icon: React.ComponentType, tone?:'blue'|'red'|'cyan'|'success', delta?:{value:number, direction:'up'|'down'}}} props
 */
export default function StatsCard({ label, value, suffix = "", icon: Icon, tone = "blue", delta }) {
  const [display, setDisplay] = useState(0);
  const mounted = useRef(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => animateValue(0, value, 900, setDisplay));
    return () => cancelAnimationFrame(raf);
  }, [value]);

  return (
    <div className="panel stat-card">
      <div className="stat-card__head">
        <span className="stat-card__label">{label}</span>
        <span className={`stat-card__icon stat-card__icon--${tone}`}>
          <Icon size={16} />
        </span>
      </div>
      <div className="stat-card__value">
        <span>{display}</span>
        {suffix}
      </div>
      {delta && (
        <div className={`stat-card__delta stat-card__delta--${delta.direction}`}>
          {delta.direction === "up" ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
          {delta.value}% vs last period
        </div>
      )}
    </div>
  );
}
