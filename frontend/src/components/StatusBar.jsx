import { useApp } from "../context/AppContext";

export default function StatusBar() {
  const { status, refresh } = useApp();
  return (
    <div aria-live="polite" className="space-y-2 text-sm">
      <p className={status.online ? "text-emerald-700" : "text-red-700"}>● {status.online ? "Backend connected" : "Backend not connected"}{status.loading && " · Loading…"} <button className="ml-2 cursor-pointer underline" onClick={refresh}>Refresh</button></p>
      {status.error && <p role="alert" className="rounded-lg border border-red-300 bg-red-50 p-3 text-red-800">{status.error}</p>}
      {status.success && <p className="rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-emerald-800">{status.success}</p>}
    </div>
  );
}
