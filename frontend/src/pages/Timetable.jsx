import { useState } from "react";
import { useApp } from "../context/AppContext";
import { label } from "../data/demoData";
import TimetableTable from "../components/TimetableTable";

export default function Timetable() {
  const { classes, isChanged } = useApp();
  const [q, setQ] = useState("");
  const [group, setGroup] = useState("All");
  const [only, setOnly] = useState(false);
  const rows = classes.filter((c) => (group === "All" || c.group === group) && (!only || isChanged(c)) && [label(c.start), c.group, c.subject, c.teacher, c.room].join(" ").toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <input className="field max-w-xs" aria-label="Search timetable" placeholder="Search teacher, subject, room" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="field max-w-40" aria-label="Filter by class" value={group} onChange={(e) => setGroup(e.target.value)}>{["All", "SY-A", "SY-B"].map((g) => <option key={g}>{g}</option>)}</select>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={only} onChange={(e) => setOnly(e.target.checked)} />Changed only</label>
      </div>
      <TimetableTable rows={rows} />
    </>
  );
}
