"""Application actions. Kept free of FastAPI so it is easy to test."""
from datetime import datetime
from . import database as db, notice, parser, scheduler
from .checker import blocked_by, qualification, time_label, validate_change


def view(c):
    hhmm = lambda m: f"{m // 60:02d}:{m % 60:02d}"
    return {**c, "start": hhmm(c["start"]), "end": hhmm(c["end"]), "time": time_label(c),
            "changed": c != next(o for o in db.ORIGINAL if o["id"] == c["id"])}


@db.persisted
def timetable():
    return [view(c) for c in db.state["timetable"]]


@db.persisted
def affected():
    ds = db.state["disruptions"]
    return [{**view(c), "causes": [d["message"] for d in blocked_by(c, ds)]}
            for c in scheduler.affected(db.state["timetable"], ds)]


def _raw_suggestions():
    s = db.state
    return scheduler.suggest(s["timetable"], s["disruptions"], s["rejected"])


@db.persisted
def suggestions():
    return [{**s, "session": view(s["session"]), "proposed": s["proposed"] and view(s["proposed"])}
            for s in _raw_suggestions()]


@db.persisted
def report(message, kind=None):
    parsed = parser.parse(message, kind)
    if "question" in parsed:
        return {"status": "needs_clarification", "question": parsed["question"]}
    ds = db.state["disruptions"]
    if any(d["resource"] == parsed["resource"] and d["start"] <= parsed["start"] and d["end"] >= parsed["end"] for d in ds):
        status = "already_reported"
    else:
        ds.append({"id": len(ds) + 1, "message": message, **parsed})
        status = "recorded"
    return {"status": status, "analysis": parsed, "affected_classes": affected(), "suggestions": suggestions()}


def _find(suggestion_id):
    return next((s for s in _raw_suggestions() if s["id"] == suggestion_id), None)


def _log(item, status):
    old, new = item["session"], item["proposed"]
    db.state["history"].insert(0, {
        "id": len(db.state["history"]) + 1, "status": status,
        "time": datetime.now().isoformat(timespec="seconds"),
        "session": f"{old['group']} {old['subject']}",
        "disruption": " + ".join(d["message"] for d in blocked_by(old, db.state["disruptions"])),
        "before": view(old), "after": view(new)})


@db.persisted
def apply(suggestion_id, confirm_qualification=False):
    """Return None if the suggestion is unknown or out of date."""
    item = _find(suggestion_id)
    if item is None:
        return None
    new = item["proposed"]
    reasons = validate_change(new, db.state["timetable"], db.state["disruptions"])
    if qualification(new["teacher"], new["subject"]) == "unverified" and not confirm_qualification:
        reasons.append(f"{new['teacher']}'s qualification for {new['subject']} is unverified. Coordinator confirmation is required.")
    if reasons:
        return {"status": "unresolved", "reasons": reasons}
    _log(item, "applied")
    _decide(suggestion_id, "applied")
    message = notice.build(item["session"], new)
    if all(n["text"] != message for n in db.state["notifications"]):
        db.state["notifications"].append({"id": len(db.state["notifications"]) + 1, "session_id": new["id"],
                                          "title": f"{new['group']} {new['subject']}", "text": message,
                                          "reason": item["reason"]})
    db.state["timetable"] = [new if c["id"] == new["id"] else c for c in db.state["timetable"]]
    return {"status": "applied", "session": view(new), "timetable": timetable(), "still_affected": affected()}


@db.persisted
def reject(suggestion_id):
    item = _find(suggestion_id)
    if item is None:
        return None
    _log(item, "rejected")
    _decide(suggestion_id, "rejected")
    db.state["rejected"].add(suggestion_id)
    return {"status": "rejected", "suggestions": suggestions()}


@db.persisted
def notifications():
    return db.state["notifications"]


@db.persisted
def disruptions():
    return db.state["disruptions"]


@db.persisted
def history():
    return db.state["history"]


def _decide(suggestion_id, status):
    db.state["decisions"].append({"id": len(db.state["decisions"]) + 1,
                                  "suggestion_id": suggestion_id, "status": status})
