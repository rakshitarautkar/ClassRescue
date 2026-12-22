import { useApp } from "../context/AppContext";
import { label } from "../data/demoData";
import { Badge } from "./ui";

export default function TimetableTable({ rows }) {
  const { isChanged } = useApp();
  return (
    <div className="card overflow-x-auto p-0">
      <table className="w-full min-w-[36rem] text-left text-sm">
        <thead className="bg-navy text-white"><tr>{["Time", "Class", "Subject", "Faculty", "Room", "Status"].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
        <tbody>
          {[...rows].sort((a, b) => a.start - b.start || a.group.localeCompare(b.group)).map((c) => (
            <tr key={c.id} className={`border-t border-slate-100 transition ${isChanged(c) ? "bg-amber-50 hover:bg-amber-100" : "hover:bg-slate-50"}`}>
              {[label(c.start), c.group, c.subject, c.teacher, c.room].map((v, i) => <td key={i} className="px-4 py-3">{v}</td>)}
              <td className="px-4 py-3">{isChanged(c) ? <Badge tone="amber">Changed</Badge> : <Badge tone="green">Scheduled</Badge>}</td>
            </tr>
          ))}
          {!rows.length && <tr><td colSpan="6" className="p-6 text-center text-slate-500">No sessions match. Clear the search or filters.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}
