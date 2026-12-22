import { createContext, useContext, useEffect, useState } from "react";
import { api } from "../services/api";

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);
const empty = { classes: [], disruptions: [], suggestions: [], history: [], notifications: [] };
const row = (c) => c && { ...c, start: Number(c.start.slice(0, 2)) };
const describe = (c) => `${c.time}, ${c.teacher}, ${c.room}`;
const title = (s) => s[0].toUpperCase() + s.slice(1);
const stamp = (t) => new Date(t).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });

function loadSettings() {
  try { return JSON.parse(localStorage.getItem("cr-settings")) || null; } catch { return null; }
}

export function AppProvider({ children }) {
  const [data, setData] = useState(empty);
  const [status, setStatus] = useState({ loading: true, online: false, error: "", success: "" });
  const [settings, setSettings] = useState(() => loadSettings() || { signature: "Timetable Coordinator", reason: false });
  useEffect(() => { try { localStorage.setItem("cr-settings", JSON.stringify(settings)); } catch { /* optional */ } }, [settings]);

  async function refresh() {
    const [t, d, s, h, n] = await Promise.all(["/timetable", "/disruptions", "/suggestions", "/history", "/notifications"].map((p) => api(p)));
    setData({
      classes: t.timetable.map(row), disruptions: d.disruptions,
      suggestions: s.suggestions.map((x) => ({ ...x, before: row(x.session), after: row(x.proposed) })),
      history: h.history.map((x) => ({ ...x, status: title(x.status), time: stamp(x.time), change: `${describe(x.before)} to ${describe(x.after)}` })),
      notifications: n.notifications,
    });
  }

  async function run(action) {
    setStatus((s) => ({ ...s, loading: true, error: "", success: "" }));
    try {
      const success = await action?.();
      await refresh();
      setStatus({ loading: false, online: true, error: "", success: success || "" });
    } catch (e) {
      setStatus({ loading: false, online: !e.message.startsWith("Cannot reach"), error: e.message, success: "" });
    }
  }
  useEffect(() => { run(); }, []);

  async function report(message, type, date) {
    let result;
    await run(async () => {
      const r = await api("/disruptions", { message, type, date });
      if (r.status === "needs_clarification") result = { error: r.question };
      else {
        const m = r.analysis.start;
        result = { name: r.analysis.resource, from: m ? `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}` : "the start of the day", hits: r.affected_classes.map(row) };
      }
    });
    return result;
  }

  const decide = (item, apply, confirm) => run(async () => {
    const r = await api(`/suggestions/${encodeURIComponent(item.id)}/${apply ? "apply" : "reject"}`, apply ? { confirm_qualification: confirm } : {});
    if (r.status === "unresolved") throw new Error(r.reasons.join(" "));
    return apply ? "Change applied and saved." : "Suggestion rejected.";
  });
  const reset = () => run(async () => { await api("/reset-demo", {}); return "Demo data reset."; });

  const isChanged = (c) => c.changed;
  const notices = data.notifications.map((n) => ({ ...n, text: `${n.text}${settings.reason ? ` Reason: ${n.reason}` : ""} – ${settings.signature}` }));
  const activity = [...data.history.map((h) => ({ text: `${h.status}: ${h.session}`, time: h.time })), ...[...data.disruptions].reverse().map((d) => ({ text: `Reported: ${d.message}`, time: "" }))];
  const value = { ...data, status, changed: data.classes.filter(isChanged), isChanged, notices, activity, settings, setSettings, report, decide, reset, refresh: () => run() };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
