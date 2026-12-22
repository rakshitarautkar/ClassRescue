import { LayoutDashboard, CalendarDays, TriangleAlert, Users, Lightbulb, CalendarCheck, Bell, History, Settings } from "lucide-react";

export const NAV = [["Dashboard", LayoutDashboard], ["Today's Timetable", CalendarDays], ["Report Disruption", TriangleAlert], ["Affected Classes", Users], ["Rescheduling Suggestions", Lightbulb], ["Updated Timetable", CalendarCheck], ["Student Notifications", Bell], ["Change History", History], ["Settings", Settings]];

export default function Sidebar({ page, go, open }) {
  return (
    <aside className={`fixed inset-y-0 left-0 z-20 w-64 overflow-y-auto bg-navy p-4 text-white transition-transform lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
      <p className="mb-6 px-3 text-2xl font-bold">ClassRescue</p>
      <nav className="space-y-1">
        {NAV.map(([name, Icon]) => (
          <button key={name} onClick={() => go(name)} aria-current={page === name ? "page" : undefined}
            className={`flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition ${page === name ? "bg-white font-semibold text-navy" : "text-blue-100 hover:bg-navy-soft"}`}>
            <Icon size={18} />{name}
          </button>
        ))}
      </nav>
    </aside>
  );
}
