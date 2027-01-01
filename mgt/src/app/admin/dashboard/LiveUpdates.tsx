"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function LiveUpdates() {
  const router = useRouter();
  const [status, setStatus] = useState("Connecting");

  useEffect(() => {
    let source: EventSource;
    let retry: ReturnType<typeof setTimeout>;
    let refresh: ReturnType<typeof setTimeout> | undefined;
    function connect() {
      source = new EventSource("/api/admin/stream");
      source.onmessage = ({ data }) => {
        setStatus(data === "sync" ? "Sync every 15s" : "Live");
        // Merge bursts of writes without delaying updates indefinitely.
        refresh ??= setTimeout(() => {
          refresh = undefined;
          router.refresh();
        }, 300);
      };
      source.onerror = () => {
        setStatus("Reconnecting");
        // EventSource retries dropped connections automatically, except on
        // terminal HTTP errors. Recheck access through the dashboard layout.
        if (source.readyState === EventSource.CLOSED) {
          router.refresh();
          retry = setTimeout(connect, 10_000);
        }
      };
    }
    connect();
    return () => {
      clearTimeout(refresh);
      clearTimeout(retry);
      source.close();
    };
  }, [router]);

  return (
    <span role="status" className="flex shrink-0 items-center gap-2 px-3 text-xs text-foreground-muted lg:mb-3">
      <span className={"size-2 rounded-full " + (status === "Live" ? "bg-emerald-400" : "bg-amber-400")}/>
      {status}
    </span>
  );
}
