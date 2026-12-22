import { useState } from "react";
import { Sparkles, Eraser } from "lucide-react";
import { DEMO_DATE } from "../data/demoData";

export default function MessageBox({ onSubmit, onClear }) {
  const blank = { message: "", type: "teacher", date: DEMO_DATE };
  const [f, setF] = useState(blank);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <form className="card space-y-4" onSubmit={(e) => { e.preventDefault(); onSubmit(f); }}>
      <label className="block text-sm font-semibold">Disruption description
        <textarea className="field mt-1" rows="3" required value={f.message} onChange={set("message")} placeholder="Patil sir is on leave after 11." />
      </label>
      <div className="flex flex-wrap gap-2">
        {[["Patil sir is on leave after 11.", "teacher"], ["Lab 2 PCs are down today.", "room"]].map(([message, type]) => (
          <button type="button" key={message} className="btn btn-light" onClick={() => setF({ ...f, message, type })}>{message}</button>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-semibold">Disruption type
          <select className="field mt-1" value={f.type} onChange={set("type")}><option value="teacher">Teacher leave</option><option value="room">Room or lab problem</option></select>
        </label>
        <label className="text-sm font-semibold">Date<input type="date" className="field mt-1" required value={f.date} onChange={set("date")} /></label>
      </div>
      <div className="flex gap-2">
        <button className="btn"><Sparkles size={16} />Submit and analyse</button>
        <button type="button" className="btn btn-light" onClick={() => { setF(blank); onClear(); }}><Eraser size={16} />Clear</button>
      </div>
    </form>
  );
}
