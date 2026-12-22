"""Finds valid changes for affected sessions."""
from . import database as db
from .checker import blocked_by, qualification, time_label, validate_change


def affected(timetable, disruptions):
    return [c for c in timetable if blocked_by(c, disruptions)]


def suggestion_id(c):
    return f"{c['id']}-{c['start']}-{c['teacher']}-{c['room']}".replace(" ", "")


def options(c, timetable, disruptions, rejected):
    """Same time first, then later periods; keep the current teacher and room if possible."""
    load = lambda t: sum(x["teacher"] == t for x in timetable)
    teachers = sorted(db.TEACHERS, key=lambda t: (t != c["teacher"], load(t), t))
    rooms = sorted(db.ROOMS, key=lambda r: r != c["room"])
    for start, end in db.PERIODS:
        if start < c["start"]:
            continue
        for teacher in teachers:
            for room in rooms:
                new = {**c, "start": start, "end": end, "teacher": teacher, "room": room}
                if suggestion_id(new) not in rejected and not validate_change(new, timetable, disruptions):
                    yield new


def _solve(pending, timetable, disruptions, rejected):
    """Try combinations so that as many sessions as possible get a fix."""
    if not pending:
        return []
    first, rest = pending[0], pending[1:]
    best = [None] + _solve(rest, timetable, disruptions, rejected)
    for new in options(first, timetable, disruptions, rejected):
        draft = [new if x["id"] == new["id"] else x for x in timetable]
        result = [new] + _solve(rest, draft, disruptions, rejected)
        if sum(map(bool, result)) > sum(map(bool, best)):
            best = result
        if all(best):
            break
    return best


def _reason(old, new):
    parts = [f"{new[k]} is listed as free at {time_label(new)}" for k in ("teacher", "room") if new[k] != old[k]]
    if new["start"] != old["start"]:
        parts.append(f"no same-time fix was available, so it moves to {time_label(new)}")
    return "; ".join(parts) + "."


def suggest(timetable, disruptions, rejected):
    pending = affected(timetable, disruptions)
    results = []
    for old, new in zip(pending, _solve(pending, timetable, disruptions, rejected)):
        if new is None:
            results.append({"id": None, "session": old, "proposed": None, "status": "unresolved",
                            "reason": f"No valid free teacher, room or period for {old['group']} {old['subject']}."})
            continue
        status = qualification(new["teacher"], new["subject"])
        results.append({"id": suggestion_id(new), "session": old, "proposed": new, "status": "pending",
                        "reason": _reason(old, new), "qualification": status,
                        "requires_confirmation": status == "unverified"})
    return results
