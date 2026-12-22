import { useState } from "react";
import { useApp } from "../context/AppContext";
import { Badge, Empty } from "../components/ui";

export default function ChangeHistory() {
  const { history } = useApp();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("All");
  const rows = history.filter((h) => (status === "All" || h.status === status) && `${h.disruption} ${h.session} ${h.change}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <div className="flex flex-wrap gap-3">
        <input className="field max-w-xs" aria-label="Search history" placeholder="Search history" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="field max-w-40" aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}>{["All", "Applied", "Rejected"].map((s) => <option key={s}>{s}</option>)}</select>
      </div>
      {!rows.length && <Empty>No matching history.</Empty>}
      {rows.map((h) => (
        <article key={h.id} className="card space-y-1 text-sm">
          <p className="flex justify-between gap-2"><b>{h.session}</b><Badge tone={h.status === "Applied" ? "green" : "red"}>{h.status}</Badge></p>
          <p>Disruption: {h.disruption}</p>
          <p>{h.status === "Applied" ? "Modification" : "Rejected proposal"}: {h.change}</p>
          <p className="text-slate-500">{h.time}</p>
        </article>
      ))}
    </>
  );
}
