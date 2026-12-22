"""Rule-based message reading (AI is not connected yet)."""
import re
from . import database as db


def parse(message, kind=None):
    text = message.lower()
    ask = lambda q: {"question": q}
    if re.search(r"\b(tomorrow|yesterday|monday|tuesday|wednesday|thursday|friday|saturday)\b", text):
        return ask("Only today's timetable is available. Is this about today?")
    if re.search(r"\b(not on leave|is back|available again)\b", text):
        return ask("To undo a report, reset the demo data.")
    teachers = [t for t in db.TEACHERS if re.search(rf"\b{t.lower()}\b", text)]
    rooms = [r for r in db.ROOMS
             if re.search(rf"\b{r.lower()}\b" if r.startswith("Lab") else rf"\b{r}\b", text)]
    found = teachers if kind == "teacher" else rooms if kind == "room" else teachers + rooms
    if len(found) != 1:
        return ask("Which one teacher, room or lab is unavailable?")
    def clock(words):
        m = re.search(rf"\b(?:{words})\s+(\d{{1,2}})(?::(\d{{2}}))?(?:\s*(am|pm))?\b", text)
        if not m:
            return None
        hour, minute = int(m[1]), int(m[2] or 0)
        if hour > 23 or minute > 59:
            return -1
        if (m[3] == "pm" and hour < 12) or (not m[3] and hour < 8):
            hour += 12
        return hour * 60 + minute

    start = clock("after|post|from|since|between")
    end = clock("until|till|to|before" + ("|and" if "between" in text else ""))
    if start is None and (end is not None or re.search(r"\b(today|all day|whole day)\b", text)):
        start = 0
    if start is None:
        return ask(f"From what time is {found[0]} unavailable? Say 'after 11' or 'today'.")
    end = 24 * 60 if end is None else end
    if start < 0 or end <= start:
        return ask("That time range is not valid. From what time, and until when?")
    return {"resource": found[0], "type": "teacher" if found[0] in db.TEACHERS else "room",
            "start": start, "end": end}
