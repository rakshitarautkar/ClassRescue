import { BookOpen, CalendarClock, TriangleAlert, CircleCheck } from "lucide-react";
import { useApp } from "../context/AppContext";
import TimetableTable from "../components/TimetableTable";

export default function Dashboard({ go }) {
  const { classes, disruptions, history, activity } = useApp();
  const stats = [["Total classes", new Set(classes.map((c) => c.group)).size, BookOpen], ["Scheduled sessions", classes.length, CalendarClock], ["Disruptions reported", disruptions.length, TriangleAlert], ["Rescheduling completed", history.filter((h) => h.status === "Applied").length, CircleCheck]];
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(([name, n, Icon]) => <div key={name} className="card transition hover:-translate-y-0.5 hover:shadow-md"><Icon className="text-navy" /><p className="mt-3 text-3xl font-bold text-navy">{n}</p><p className="text-sm text-slate-500">{name}</p></div>)}
      </div>
      <div className="flex flex-wrap gap-2">{["Report Disruption", "Rescheduling Suggestions", "Student Notifications"].map((p, i) => <button key={p} className={i ? "btn btn-light" : "btn"} onClick={() => go(p)}>{p}</button>)}</div>
      <h2 className="font-semibold">Today’s timetable</h2>
      <TimetableTable rows={classes} />
      <section className="card">
        <h2 className="mb-2 font-semibold">Recent activities</h2>
        {activity.length ? activity.slice(0, 5).map((a, i) => <p key={i} className="border-t border-slate-100 py-2 text-sm">{a.text}<span className="block text-xs text-slate-500">{a.time}</span></p>) : <p className="text-sm text-slate-500">Nothing yet. Report a disruption to begin.</p>}
      </section>
    </>
  );
}
