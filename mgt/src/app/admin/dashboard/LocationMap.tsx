"use client";

import { useEffect, useRef, useState } from "react";
import type { Map as LeafletMap } from "leaflet";
import "leaflet/dist/leaflet.css";
import type { MapGroup } from "./demographics";

type Props = { groups: MapGroup[]; missing: number; unmapped: number };

function Breakdown({ title, data }: { title: string; data: Record<string, number> }) {
  return <div className="mt-4">
    <h3 className="mb-1 text-xs font-semibold tracking-wide text-foreground-muted uppercase">{title}</h3>
    {Object.entries(data).sort((a,b) => b[1]-a[1]).map(([label, n]) =>
      <div key={label} className="flex justify-between gap-3 py-1"><span>{label}</span><strong>{n}</strong></div>)}
  </div>;
}

function fit(map: LeafletMap, groups: MapGroup[]) {
  if (!groups.length) { map.setView([19.13, 73.02], 9); return; }
  map.fitBounds(groups.map(g => [g.lat, g.lng] as [number, number]), { padding: [36, 36], maxZoom: 12 });
}

export default function LocationMap({ groups, missing, unmapped }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const [selection, setSelection] = useState("");
  const [failed, setFailed] = useState(false);
  const active = groups.find(g => g.label === selection);
  const mapped = groups.reduce((total, group) => total + group.total, 0);

  function focus(group: MapGroup) {
    setSelection(group.label);
    map.current?.setView([group.lat, group.lng], 13);
  }

  useEffect(() => {
    const node = container.current;
    if (!node) return;
    let disposed = false;
    let resize: ResizeObserver | undefined;
    import("leaflet").then(L => {
      if (disposed) return;
      const instance = L.map(node, { scrollWheelZoom: false, maxZoom: 16, minZoom: 5 });
      map.current = instance;
      fit(instance, groups);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).on("tileerror", () => setFailed(true)).addTo(instance);
      for (const group of groups) {
        const size = Math.min(52, 26 + 4 * Math.sqrt(group.total));
        const marker = L.marker([group.lat, group.lng], {
          title: group.label + " (" + group.total + ")",
          icon: L.divIcon({ html: String(group.total), className: "mgt-count", iconSize: [size, size] }),
        }).addTo(instance);
        marker.bindTooltip(group.label + " · " + group.total);
        marker.on("click", () => focus(group));
      }
      resize = new ResizeObserver(() => instance.invalidateSize());
      resize.observe(node);
    }).catch(() => setFailed(true));
    return () => {
      disposed = true;
      resize?.disconnect();
      map.current?.remove();
      map.current = null;
    };
  }, [groups]);

  return <section className="panel p-5">
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div><h2>Where members live</h2>
        <p className="mt-1 text-sm text-foreground-muted">{mapped} mapped · {missing} missing location · {unmapped} unlisted areas</p>
      </div>
      {!!groups.length && <button className="action" onClick={() => { setSelection(""); if (map.current) fit(map.current, groups); }}>Show all regions</button>}
    </div>
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_250px]">
      <div className="relative isolate h-96 overflow-hidden rounded-xl bg-card-raised" ref={container} aria-label="Members by region"/>
      <div className="max-h-96 overflow-y-auto rounded-xl border border-border p-3">
        {!groups.length && <p className="py-3 text-foreground-muted">No mapped neighbourhoods in this selection yet.</p>}
        {active ? <>
          <button className="mb-3 text-xs text-primary-300" onClick={() => setSelection("")}>← All regions</button>
          <h3 className="font-semibold">{active.label} · {active.total}</h3>
          <Breakdown title="Areas" data={active.areas}/>
          <Breakdown title="Study or work" data={active.occupations}/>
          <Breakdown title="Gender" data={active.genders}/>
        </> : groups.map(group => <button key={group.label} className="flex w-full items-center justify-between gap-3 rounded-lg p-2 text-left hover:bg-card-hover"
          onClick={() => focus(group)}>{group.label}<strong className="text-primary-300">{group.total}</strong></button>)}
      </div>
    </div>
    {failed && <p role="status" className="mt-3 text-primary-300">Some map tiles are unavailable. The region breakdown is still available.</p>}
    <p className="mt-3 text-xs text-foreground-muted">Markers show approximate region centres. Select a count or region to zoom in and explore its demographics.</p>
  </section>;
}
