"use client";
import { Download, Printer } from "lucide-react";

export default function Export({ reports, period }: { reports: Record<string, Record<string, number>>; period: string }) {
  function download() {
    const rows = [["Period","Report","Group","Value"]];
    for (const [report, values] of Object.entries(reports)) {
      for (const [key, value] of Object.entries(values)) rows.push([period, report, key, String(value)]);
    }
    const csv = rows.map(row => row.map(item => {
      const safe = /^[\s]*[=+@-]/.test(item) ? "'" + item : item;
      return '"' + safe.replaceAll('"','""') + '"';
    }).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "mgt-report-" + new Date().toISOString().slice(0,10) + ".csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <div className="flex gap-2">
    <button className="action" onClick={() => window.print()}><Printer size={15}/>Print</button>
    <button className="action primary" onClick={download}><Download size={15}/>Export CSV</button>
  </div>;
}
