import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { useApp } from "../context/AppContext";

export default function Settings() {
  const { settings, setSettings, reset } = useApp();
  const [confirm, setConfirm] = useState(false);
  return (
    <>
      <section className="card space-y-4">
        <h2 className="font-semibold">Notice preferences</h2>
        <label className="block text-sm">Sign notices as<input className="field mt-1 max-w-sm" value={settings.signature} onChange={(e) => setSettings({ ...settings, signature: e.target.value })} /></label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={settings.reason} onChange={(e) => setSettings({ ...settings, reason: e.target.checked })} />Include the reason in notices</label>
      </section>
      <section className="card space-y-3">
        <h2 className="font-semibold">Reset demo data</h2>
        <p className="text-sm">Restores the original timetable and clears disruptions and history. This permanently deletes saved history.</p>
        {confirm ? <div className="flex flex-wrap items-center gap-2"><span className="text-sm font-semibold">Reset everything?</span><button className="btn bg-red-700 hover:bg-red-800" onClick={() => { reset(); setConfirm(false); }}>Yes, reset</button><button className="btn btn-light" onClick={() => setConfirm(false)}>Cancel</button></div>
          : <button className="btn" onClick={() => setConfirm(true)}><RotateCcw size={16} />Reset demo data</button>}
      </section>
    </>
  );
}
