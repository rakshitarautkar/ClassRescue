// SIMULATED analysis for frontend testing. The FastAPI backend will replace this file.
import { DEMO_DATE, FREE, PERIODS, ROOMS, TEACHERS, label } from "../data/demoData";

export function parseMessage(text, type, date) {
  const t = text.toLowerCase();
  if (date !== DEMO_DATE) return { error: "The demo only has the timetable for 22 December 2026." };
  if (/\b(until|till|before|between)\b/.test(t)) return { error: "The demo cannot handle an end time yet. From what time is it unavailable for the rest of the day?" };
  if (/\b(not on leave|is back|available again)\b/.test(t)) return { error: "To undo a report, use Reset demo data in Settings." };
  const teachers = TEACHERS.filter((n) => t.includes(n.toLowerCase()));
  const rooms = ROOMS.filter((r) => new RegExp(`\\b${r.startsWith("Lab") ? r.toLowerCase() : "(room )?" + r}\\b`).test(t));
  const names = type === "teacher" ? teachers : rooms;
  if (names.length !== 1) return { error: type === "teacher" ? "Which one teacher is unavailable? Use Patil, Kulkarni, Joshi or Deshmukh, with type Teacher leave." : "Which one room or lab is unavailable? For example, Lab 2, with type Room or lab problem." };
  const time = t.match(/\b(?:after|post|from|since)\s+(\d{1,2})\b/);
  if (!time && !/\b(today|all day|whole day)\b/.test(t)) return { error: `From what time is ${names[0]} unavailable? Add "after 11" or "today".` };
  let from = time ? Number(time[1]) : 10;
  if (from < 8) from += 12;
  return { name: names[0], from };
}

const blocked = (ds, name, start) => ds.some((d) => d.name === name && start >= d.from);
export const affected = (classes, ds) => classes.filter((c) => blocked(ds, c.teacher, c.start) || blocked(ds, c.room, c.start));

export function findClashes(classes) {
  const seen = new Set(), clashes = [];
  for (const c of classes) for (const key of [c.teacher, c.group, "Room " + c.room]) {
    const id = `${key} at ${label(c.start)}`;
    if (seen.has(id)) clashes.push(id);
    seen.add(id);
  }
  return clashes;
}

export const optionKey = (s) => `${s.id}|${s.start}|${s.teacher}|${s.room}`;

function findOption(c, classes, ds, rejected) {
  const load = (n) => classes.filter((x) => x.teacher === n).length;
  for (const { start } of PERIODS.filter((p) => p.start >= c.start)) {
    const moved = start !== c.start;
    const usable = (n, own) => !blocked(ds, n, start) && ((!moved && n === own) || FREE[n]?.includes(start));
    const teachers = [c.teacher, ...TEACHERS.filter((n) => n !== c.teacher).sort((a, b) => load(a) - load(b) || a.localeCompare(b))].filter((n) => usable(n, c.teacher));
    const rooms = [c.room, ...ROOMS.filter((r) => r !== c.room)].filter((r) => r.startsWith("Lab") === c.lab && usable(r, c.room));
    for (const teacher of teachers) for (const room of rooms) {
      const next = { ...c, start, teacher, room };
      if (!rejected.includes(optionKey(next)) && !findClashes(classes.map((x) => (x.id === c.id ? next : x))).length) return next;
    }
  }
  return null;
}

export function suggest(classes, ds, rejected) {
  let draft = classes;
  return affected(classes, ds).map((c) => {
    const next = findOption(c, draft, ds, rejected);
    if (!next) return { before: c, after: null };
    draft = draft.map((x) => (x.id === c.id ? next : x));
    const reasons = [];
    if (next.teacher !== c.teacher) reasons.push(`${next.teacher} is listed free at ${label(next.start)}`);
    if (next.room !== c.room) reasons.push(`${next.room} is a free ${c.lab ? "lab" : "classroom"} at ${label(next.start)}`);
    if (next.start !== c.start) reasons.push(`no same-time option was available, so it moves to ${label(next.start)} when ${next.group} has no class`);
    return { before: c, after: next, reason: reasons.join("; ") + "." };
  });
}
