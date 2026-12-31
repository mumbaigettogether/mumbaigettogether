"use client";

import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip } from "chart.js";
import { Bar } from "react-chartjs-2";
ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip);

export default function Chart({ title, values }: { title: string; values: Record<string, number> }) {
  const labels = Object.keys(values);
  const numbers = Object.values(values);
  return (
    <section className="panel p-5">
      <h2>{title}</h2>
      <div className="relative mt-5 h-52">
        {numbers.some(Boolean) ? <Bar aria-label={title + ": " + labels.map(label => label + " " + values[label]).join(", ")}
          data={{ labels, datasets: [{ data: numbers, backgroundColor: "#ff800a", hoverBackgroundColor: "#ffb96e", borderRadius: 5, maxBarThickness: 36 }] }}
          options={{ responsive: true, maintainAspectRatio: false, animation: false,
            scales: {
              x: { ticks: { color: "#bdbdbd" }, grid: { display: false } },
              y: { beginAtZero: true, ticks: { precision: 0, color: "#bdbdbd" }, grid: { color: "#303030" } },
            },
            plugins: { tooltip: { displayColors: false, backgroundColor: "#242424", borderColor: "#444", borderWidth: 1 } } }} />
          : <div className="grid h-full place-items-center text-foreground-muted">No activity recorded yet</div>}
      </div>
    </section>
  );
}
