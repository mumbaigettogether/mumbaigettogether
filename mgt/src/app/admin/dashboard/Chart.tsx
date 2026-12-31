"use client";

import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend } from "chart.js";
import { Bar, Doughnut } from "react-chartjs-2";
ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

const colors = ["#ff800a", "#2dd4bf", "#a5b4fc", "#fb7185", "#facc15", "#60a5fa"];

export default function Chart({ title, values, radial = false }: {
  title: string; values: Record<string, number>; radial?: boolean;
}) {
  const labels = Object.keys(values);
  const numbers = Object.values(values);
  const total = numbers.reduce((sum,n) => sum + n, 0);
  const description = title + " — " + labels.map(label => label + " " + values[label]).join(", ");
  const ranked = labels.length > 9;

  return (
    <section className="panel p-5">
      <h2>{title}</h2>
      {!total ? <p className="grid h-52 place-items-center text-sm text-foreground-muted">No activity recorded yet</p>
        : radial ? <div className="mt-5 flex flex-wrap items-center gap-6">
          <div className="relative mx-auto size-44">
            <Doughnut aria-label={description} data={{ labels, datasets: [{ data: numbers,
              backgroundColor: labels.map((label,i) => label === "Unknown" ? "#77777f" : colors[i % colors.length]),
              borderWidth: 0, spacing: 3, borderRadius: 4 }] }}
              options={{ cutout: "73%", animation: false, plugins: { legend: { display: false } } }}/>
            <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
              <strong className="text-2xl">{total.toLocaleString("en-IN")}</strong><span className="text-xs text-foreground-muted">Total</span>
            </div>
          </div>
          <div className="min-w-36 flex-1">
            {labels.map((label,i) => <div key={label} className="flex items-center gap-2 border-b border-border-subtle py-2 text-xs">
              <span className="size-2 shrink-0 rounded-full" style={{ background: label === "Unknown" ? "#77777f" : colors[i % colors.length] }}/>
              <span className="mr-auto">{label}</span><strong>{numbers[i]}</strong>
              <span className="w-11 text-right text-foreground-muted">{Math.round(numbers[i]*100/total)}%</span>
            </div>)}
          </div>
        </div> : ranked ? <div className="mt-4 max-h-60 space-y-3 overflow-auto pr-2">
          {Object.entries(values).sort((a,b) => b[1]-a[1]).map(([item,n]) => <div key={item}>
            <div className="mb-1 flex justify-between gap-2 text-xs"><span>{item}</span><strong>{n}</strong></div>
            <div className="h-1.5 rounded-full bg-card-raised"><div className="h-full rounded-full bg-primary" style={{ width: n / total * 100 + "%" }}/></div>
          </div>)}
        </div> : <div className="relative mt-5 h-52">
          <Bar aria-label={description} data={{ labels, datasets: [{ data: numbers, backgroundColor: "#ff800a", hoverBackgroundColor: "#ffb96e", borderRadius: 5, maxBarThickness: 36 }] }}
            options={{ responsive: true, maintainAspectRatio: false, animation: false,
              scales: {
                x: { ticks: { color: "#bdbdbd" }, grid: { display: false } },
                y: { beginAtZero: true, ticks: { precision: 0, color: "#bdbdbd" }, grid: { color: "#ffffff17" } },
              },
              plugins: { tooltip: { displayColors: false, backgroundColor: "#16161deb", borderColor: "#ffffff38", borderWidth: 1 }, legend: { display: false } },
            }}/>
        </div>}
    </section>
  );
}
