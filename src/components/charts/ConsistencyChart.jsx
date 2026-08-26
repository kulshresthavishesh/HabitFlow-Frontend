import { useChart } from "./useChart.js";

const GRID_COLOR = "rgba(255,255,255,0.06)";
const FONT = "'JetBrains Mono', monospace";

/** @param {{labels: string[], values: number[]}} props */
export default function ConsistencyChart({ labels, values }) {
  const canvasRef = useChart(
    () => ({
      type: "bar",
      data: {
        labels,
        datasets: [
          {
            data: values,
            borderRadius: 6,
            barThickness: 18,
            backgroundColor: values.map((v) => (v >= 70 ? "#2ee6a8" : v >= 40 ? "#ffb020" : "#ff3b4e")),
          },
        ],
      },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "#151b26",
            titleColor: "#edf1f7",
            bodyColor: "#8f9ab0",
            borderColor: "rgba(255,255,255,0.1)",
            borderWidth: 1,
            padding: 10,
            cornerRadius: 8,
            callbacks: { label: (c) => `${c.parsed.x}% consistency` },
          },
        },
        scales: {
          x: { min: 0, max: 100, grid: { color: GRID_COLOR }, border: { display: false }, ticks: { callback: (v) => `${v}%` } },
          y: { grid: { display: false }, border: { display: false } },
        },
      },
    }),
    [JSON.stringify(labels), JSON.stringify(values)]
  );

  return <canvas ref={canvasRef} />;
}
