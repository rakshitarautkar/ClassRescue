"""Clash detection and validation. Never relies on AI."""
from . import database as db


def overlaps(a_start, a_end, b_start, b_end):
    return a_start < b_end and b_start < a_end


def is_lab(room):
    return room.startswith("Lab")


def time_label(c):
    hour = lambda m: f"{(m // 60 - 1) % 12 + 1}" + (f":{m % 60:02d}" if m % 60 else "")
    return f"{hour(c['start'])}–{hour(c['end'])}"


def blocked_by(c, disruptions):
    return [d for d in disruptions
            if d["resource"] in (c["teacher"], c["room"])
            and overlaps(c["start"], c["end"], d["start"], d["end"])]


def qualification(teacher, subject):
    taught = any(c["teacher"] == teacher and c["subject"] == subject for c in db.ORIGINAL)
    return "verified" if taught or subject in db.QUALIFICATIONS.get(teacher, []) else "unverified"


def check_timetable(timetable):
    problems = []
    if len({c["id"] for c in timetable}) != len(timetable):
        problems.append("Duplicate session.")
    for i, a in enumerate(timetable):
        if (a["start"], a["end"]) not in db.PERIODS:
            problems.append(f"Invalid time slot for session {a['id']}.")
        if a["lab"] != is_lab(a["room"]):
            problems.append(f"{a['subject']} is in the wrong kind of room.")
        for b in timetable[i + 1:]:
            if overlaps(a["start"], a["end"], b["start"], b["end"]):
                for key, name in (("teacher", "Teacher"), ("room", "Room"), ("group", "Class")):
                    if a[key] == b[key]:
                        problems.append(f"{name} clash: {a[key]} at {time_label(b)}.")
    return problems


def validate_change(new, timetable, disruptions):
    """Return the reasons a proposed session is invalid (empty list = valid)."""
    old = next((c for c in timetable if c["id"] == new["id"]), None)
    if old is None:
        return ["The session no longer exists."]
    if new["teacher"] not in db.TEACHERS or new["room"] not in db.ROOMS:
        return ["Unknown teacher or room."]
    reasons = [f"{d['resource']} is unavailable." for d in blocked_by(new, disruptions)]
    moved = (new["start"], new["end"]) != (old["start"], old["end"])
    for key in ("teacher", "room"):
        free = any(s <= new["start"] and new["end"] <= e for s, e in db.FREE.get(new[key], []))
        if (moved or new[key] != old[key]) and not free:
            reasons.append(f"{new[key]} is not listed as free at {time_label(new)}.")
    proposed = [new if c["id"] == new["id"] else c for c in timetable]
    return reasons + check_timetable(proposed)
