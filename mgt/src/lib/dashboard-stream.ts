import mongoose from "mongoose";
import { invalidateAdminCache } from "./admin-cache";

type Update = "live" | "sync" | "change";
type Listener = (update: Update) => void;

// One database cursor per server process, regardless of the number of open tabs.
const listeners = new Set<Listener>();
let stop: (() => void) | undefined;
let state: "live" | "sync" | undefined;

function watchDashboard() {
  const collections = ["users", "events", "bookings", "queries", "admins"];
  let stopped = false;
  let retry: ReturnType<typeof setTimeout> | undefined;
  let fallback: ReturnType<typeof setInterval> | undefined;
  let closeCursor: (() => void) | undefined;

  async function notify(update: Update, collection?: string) {
    // A new cursor may have missed writes while no dashboards were connected.
    if (!collection) {
      await Promise.all([invalidateAdminCache("users"), invalidateAdminCache("events")]);
    } else if (collection === "users" || collection === "events") {
      await invalidateAdminCache(collection);
    }
    if (stopped || (update !== "change" && update !== state)) return;
    for (const send of listeners) send(update);
  }

  async function connect() {
    try {
      const db = mongoose.connection.db;
      if (!db) throw new Error("Dashboard database unavailable");
      const cursor = db.watch([
        { $match: { "ns.coll": { $in: collections } } },
        { $project: { _id: 1, ns: 1, operationType: 1 } },
      ], { maxAwaitTimeMS: 1000 });
      closeCursor = () => { void cursor.close().catch(() => {}); };
      // Wait for the first batch (even if empty) before reporting live status.
      // The initial full refresh includes any change returned by this read.
      await cursor.tryNext();
      if (stopped) return;
      clearInterval(fallback);
      fallback = undefined;
      state = "live";
      await notify("live");
      for await (const change of cursor) {
        if (stopped) break;
        if ("ns" in change && "coll" in change.ns) await notify("change", change.ns.coll);
      }
    } catch {
      if (!stopped) console.warn("Dashboard change stream unavailable. Retrying in one minute.");
    } finally {
      closeCursor?.();
      closeCursor = undefined;
    }
    if (stopped) return;
    // Standalone MongoDB and restricted accounts cannot use change streams.
    if (!fallback) {
      state = "sync";
      void notify("sync");
      fallback = setInterval(() => void notify("sync"), 15_000);
    }
    retry = setTimeout(connect, 60_000);
  }

  void connect();
  return () => {
    stopped = true;
    clearTimeout(retry);
    clearInterval(fallback);
    closeCursor?.();
    state = undefined;
  };
}

export function subscribeDashboard(send: Listener) {
  stop ??= watchDashboard();
  listeners.add(send);
  if (state) send(state);
  return () => {
    listeners.delete(send);
    if (!listeners.size) {
      stop?.();
      stop = undefined;
    }
  };
}
