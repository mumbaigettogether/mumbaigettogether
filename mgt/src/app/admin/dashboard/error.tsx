"use client";

export default function DashboardError({ reset }: { reset: () => void }) {
  return <div role="alert" className="panel space-y-4 p-8"><h2>Couldn’t load the dashboard</h2><button className="action" onClick={reset}>Try again</button></div>;
}
