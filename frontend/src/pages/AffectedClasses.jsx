import { useApp } from "../context/AppContext";
import { label } from "../data/demoData";
import { Badge, Empty } from "../components/ui";

export default function AffectedClasses({ go }) {
  const { suggestions } = useApp();
  if (!suggestions.length) return <Empty>No class is waiting for a fix.</Empty>;
  return (
    <>
      {suggestions.map(({ before: c, after }) => (
        <div key={c.id} className="card flex flex-wrap items-center gap-3">
          <p><b>{c.group} {c.subject}</b><span className="block text-sm text-slate-500">{label(c.start)}, {c.teacher}, {c.room}</span></p>
          <span className="ml-auto"><Badge tone={after ? "amber" : "red"}>{after ? "Needs approval" : "Cannot be fixed"}</Badge></span>
        </div>
      ))}
      <button className="btn" onClick={() => go("Rescheduling Suggestions")}>View suggestions</button>
    </>
  );
}
