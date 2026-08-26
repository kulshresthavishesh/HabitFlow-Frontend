import { useChart } from "./useChart.js";

const GRID_COLOR = "rgba(255,255,255,0.06)";
const FONT = "'JetBrains Mono', monospace";

function tooltipTheme() {
  return {
    backgroundColor: "#151b26",
    titleColor: "#edf1f7",
    bodyColor: "#8f9ab0",
    borderColor: "rgba(255,255,255,0.1)",
    borderWidth: 1,
    padding: 10,
    cornerRadius: 8,
    displayColors: false,
    titleFont: { family: FONT, size: 11 },
    bodyFont: { family: FONT, size: 11 },
  };
}

/** @param {{labels: string[], values: number[]}} props */
export default function DailyBarChart({ labels, values }) {
  const canvasRef = useChart(
    () => ({
      type: "bar",
      data: {
        labels,
        datasets: [
          {
            data: values,
            borderRadius: 6,
            maxBarThickness: 34,
            backgroundColor: (ctx) => {
              const { ctx: c, chartArea } = ctx.chart;
              if (!chartArea) return "#2f8fff";
              const gradient = c.createLinearGradient(0, chartArea.bottom, 0, chartArea.top);
              gradient.addColorStop(0, "rgba(47,143,255,0.5)");
              gradient.addColorStop(1, "#00e5ff");
              return gradient;
            },
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { ...tooltipTheme(), callbacks: { label: (c) => `${c.parsed.y}%` } },
        },
        scales: {
          x: { grid: { display: false }, border: { display: false } },
          y: {
            min: 0,
            max: 100,
            ticks: { stepSize: 25, callback: (v) => `${v}%` },
            grid: { color: GRID_COLOR },
            border: { display: false },
          },
        },
      },
    }),
    [JSON.stringify(labels), JSON.stringify(values)]
  );

  return <canvas ref={canvasRef} />;
}
