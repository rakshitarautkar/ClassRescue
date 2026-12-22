import { Check, X } from "lucide-react";
import { useState } from "react";
import { useApp } from "../context/AppContext";
import { label } from "../data/demoData";
import { Badge, DemoNote, Empty } from "../components/ui";

export default function Suggestions({ go }) {
  const { suggestions, decide, isChanged, status } = useApp();
  const [ok, setOk] = useState({});
  return (
    <>
      <DemoNote />
      {!suggestions.length && <Empty>No suggestions are pending. <button className="btn ml-2" onClick={() => go("Updated Timetable")}>View updated timetable</button></Empty>}
      {suggestions.map((s) => {
        const { before: b, after: a } = s;
        return (
          <article key={b.id} className="card space-y-3">
            <h2 className="font-semibold text-navy">{b.group} {b.subject}, {label(b.start)} <Badge tone={a ? "blue" : "red"}>{a ? "Pending" : "No solution"}</Badge></h2>
            {isChanged(b) && <p className="text-sm font-semibold text-red-700">The earlier fix for this class is no longer valid.</p>}
            {a ? (
              <>
                <dl className="grid grid-cols-2 gap-3 text-sm md:grid-cols-5">
                  {[["Original teacher", b.teacher], ["Original room", b.room], [a.teacher === b.teacher ? "Teacher (same)" : "Replacement teacher", a.teacher], ["Available room", a.room], ["New time", label(a.start)]].map(([k, v]) => <div key={k}><dt className="text-slate-500">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
                </dl>
                <p className="text-sm"><b>Reason:</b> {s.reason}</p>
                {s.requires_confirmation && <label className="flex items-center gap-2 rounded-lg bg-amber-50 p-3 text-sm"><input type="checkbox" checked={!!ok[s.id]} onChange={(e) => setOk({ ...ok, [s.id]: e.target.checked })} />Qualification unverified: I confirm {a.teacher} can teach {a.subject}.</label>}
                <div className="flex gap-2"><button className="btn" disabled={status.loading || (s.requires_confirmation && !ok[s.id])} onClick={() => decide(s, true, !!ok[s.id])}><Check size={16} />Apply</button><button className="btn btn-light" disabled={status.loading} onClick={() => decide(s, false)}><X size={16} />Reject</button></div>
              </>
            ) : <p className="text-sm">No suitable free teacher or room remains for this class. Handle it manually.</p>}
          </article>
        );
      })}
    </>
  );
}
