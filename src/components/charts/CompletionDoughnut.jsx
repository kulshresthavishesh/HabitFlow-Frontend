import { useChart } from "./useChart.js";

const FONT = "'JetBrains Mono', monospace";

/** @param {{completed: number, missed: number}} props */
export default function CompletionDoughnut({ completed, missed }) {
  const canvasRef = useChart(
    () => ({
      type: "doughnut",
      data: {
        labels: ["Completed", "Missed"],
        datasets: [
          {
            data: [completed, missed],
            backgroundColor: ["#2ee6a8", "#ff3b4e"],
            borderColor: "#0d1219",
            borderWidth: 4,
            hoverOffset: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "72%",
        plugins: {
          legend: {
            position: "bottom",
            labels: { boxWidth: 10, boxHeight: 10, padding: 16, font: { family: FONT, size: 11 } },
          },
          tooltip: {
            backgroundColor: "#151b26",
            titleColor: "#edf1f7",
            bodyColor: "#8f9ab0",
            borderColor: "rgba(255,255,255,0.1)",
            borderWidth: 1,
            padding: 10,
            cornerRadius: 8,
          },
        },
      },
    }),
    [completed, missed]
  );

  return <canvas ref={canvasRef} />;
}
