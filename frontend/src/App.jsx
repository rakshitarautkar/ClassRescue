import { useState } from "react";
import { Menu } from "lucide-react";
import StatusBar from "./components/StatusBar";
import Sidebar from "./components/Sidebar";
import { AppProvider } from "./context/AppContext";
import Dashboard from "./pages/Dashboard";
import Timetable from "./pages/Timetable";
import ReportDisruption from "./pages/ReportDisruption";
import AffectedClasses from "./pages/AffectedClasses";
import Suggestions from "./pages/Suggestions";
import UpdatedTimetable from "./pages/UpdatedTimetable";
import Notifications from "./pages/Notifications";
import ChangeHistory from "./pages/ChangeHistory";
import Settings from "./pages/Settings";

const PAGES = { Dashboard, "Today's Timetable": Timetable, "Report Disruption": ReportDisruption, "Affected Classes": AffectedClasses, "Rescheduling Suggestions": Suggestions, "Updated Timetable": UpdatedTimetable, "Student Notifications": Notifications, "Change History": ChangeHistory, Settings };

export default function App() {
  const [page, setPage] = useState("Dashboard");
  const [open, setOpen] = useState(false);
  const go = (name) => { setPage(name); setOpen(false); window.scrollTo(0, 0); };
  const Page = PAGES[page];
  return (
    <AppProvider>
      <Sidebar page={page} go={go} open={open} />
      {open && <div className="fixed inset-0 z-10 bg-black/40 lg:hidden" onClick={() => setOpen(false)} />}
      <div className="lg:pl-64">
        <header className="flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-4 sm:px-8">
          <button className="cursor-pointer lg:hidden" aria-label="Open menu" onClick={() => setOpen(true)}><Menu /></button>
          <h1 className="text-xl font-bold text-navy">{page}</h1>
          <span className="ml-auto text-right text-sm text-slate-500">22 Dec 2026</span>
        </header>
        <main className="mx-auto max-w-6xl space-y-5 p-4 sm:p-8"><StatusBar /><Page go={go} /></main>
      </div>
    </AppProvider>
  );
}
