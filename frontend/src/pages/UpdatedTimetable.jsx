import { useApp } from "../context/AppContext";
import TimetableTable from "../components/TimetableTable";
import { findClashes } from "../services/api";
import { Badge } from "../components/ui";

export default function UpdatedTimetable() {
  const { classes, changed, suggestions } = useApp();
  const clashes = findClashes(classes);
  return (
    <>
      <div className="flex flex-wrap gap-2"><Badge tone="amber">{changed.length} changed</Badge><Badge tone={clashes.length ? "red" : "green"}>{clashes.length ? `Clash: ${clashes.join(", ")}` : "No clashes"}</Badge>{suggestions.length > 0 && <Badge tone="red">{suggestions.length} still affected</Badge>}</div>
      <TimetableTable rows={classes} />
    </>
  );
}
