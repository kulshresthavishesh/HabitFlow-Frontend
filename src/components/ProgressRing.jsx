import { useEffect, useRef, useState } from "react";
import { animateValue, clamp } from "../utils/helpers.js";

const RADIUS = 90;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const TICK_COUNT = 40;

function Ticks() {
  const ticks = [];
  for (let i = 0; i < TICK_COUNT; i++) {
    const angle = (i / TICK_COUNT) * 360;
    const rad = (angle * Math.PI) / 180;
    const rOuter = RADIUS + 18;
    const rInner = RADIUS + 12;
    const cx = 100 + rOuter * Math.cos(rad);
    const cy = 100 + rOuter * Math.sin(rad);
    const ix = 100 + rInner * Math.cos(rad);
    const iy = 100 + rInner * Math.sin(rad);
    ticks.push(<line key={i} x1={ix} y1={iy} x2={cx} y2={cy} className="ring-tick" />);
  }
  return ticks;
}

/** @param {{percent: number, label?: string}} props */
export default function ProgressRing({ percent, label = "Today's Progress" }) {
  const safePercent = clamp(percent, 0, 100);
  const fillRef = useRef(null);
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      if (fillRef.current) {
        const offset = CIRCUMFERENCE - (safePercent / 100) * CIRCUMFERENCE;
        fillRef.current.style.strokeDashoffset = offset;
      }
    });
    animateValue(0, safePercent, 1100, setDisplayValue);
    return () => cancelAnimationFrame(raf);
  }, [safePercent]);

  return (
    <div className="ring-wrap">
      <svg viewBox="0 0 200 200">
        <defs>
          <linearGradient id="ringGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2f8fff" />
            <stop offset="55%" stopColor="#00e5ff" />
            <stop offset="100%" stopColor="#ff3b4e" />
          </linearGradient>
        </defs>
        <Ticks />
        <circle className="ring-track" cx="100" cy="100" r={RADIUS} />
        <circle
          ref={fillRef}
          className="ring-fill"
          cx="100"
          cy="100"
          r={RADIUS}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE}
        />
      </svg>
      <div className="ring-center">
        <div className="ring-center__value">
          <span>{displayValue}</span>%
        </div>
        <div className="ring-center__label">{label}</div>
      </div>
    </div>
  );
}
