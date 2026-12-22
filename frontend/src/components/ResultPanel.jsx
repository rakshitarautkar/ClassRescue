import { label } from "../data/demoData";
import { DemoNote } from "./ui";

export default function ResultPanel({ result, go }) {
  if (result.error) return <div role="alert" className="card border-amber-300 bg-amber-50">{result.error}</div>;
  return (
    <div className="card space-y-3" role="status">
      <DemoNote />
      <p><b>{result.name}</b> unavailable from <b>{result.from}</b>.</p>
      {result.hits.length ? (
        <ul className="list-disc pl-5 text-sm">{result.hits.map((c) => <li key={c.id}>{c.group} {c.subject}, {label(c.start)}</li>)}</ul>
      ) : <p className="text-sm">No classes are affected.</p>}
      {result.hits.length > 0 && <div className="flex gap-2"><button className="btn" onClick={() => go("Rescheduling Suggestions")}>View suggestions</button><button className="btn btn-light" onClick={() => go("Affected Classes")}>View affected classes</button></div>}
    </div>
  );
}
