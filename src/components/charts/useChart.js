import { useEffect, useRef } from "react";
import Chart from "chart.js/auto";

Chart.defaults.color = "#8f9ab0";
Chart.defaults.font.family = "'JetBrains Mono', monospace";
Chart.defaults.font.size = 11;

/** Creates a Chart.js instance on mount, destroys it on unmount/config change. */
export function useChart(buildConfig, deps) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    chartRef.current = new Chart(canvasRef.current, buildConfig());
    return () => chartRef.current?.destroy();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return canvasRef;
}
