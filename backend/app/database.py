"""Database storage through SQLAlchemy (SQLite locally, PostgreSQL in production)."""
import functools
import json
import os
import re
import threading
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import create_engine, text

DATE = "2026-12-22"
PERIODS = [(600, 660), (660, 720), (720, 780)]  # minutes after midnight
TEACHERS = ["Patil", "Kulkarni", "Joshi", "Deshmukh"]
ROOMS = ["301", "302", "303", "Lab 1", "Lab 2"]
FREE = {"Joshi": [(600, 720)], "Deshmukh": [(660, 780)], "Kulkarni": [(720, 780)],
        "303": [(600, 780)], "Lab 1": [(720, 780)]}
# Configured qualifications, e.g. {"Deshmukh": ["DSA"]}. None were supplied.
QUALIFICATIONS: dict[str, list[str]] = {}


def _row(id, start, group, subject, teacher, room, lab=False):
    return {"id": id, "start": start, "end": start + 60, "group": group,
            "subject": subject, "teacher": teacher, "room": room, "lab": lab}


ORIGINAL = [
    _row(1, 600, "SY-A", "DSA", "Patil", "301"),
    _row(2, 660, "SY-A", "DBMS Lab", "Kulkarni", "Lab 2", True),
    _row(3, 660, "SY-B", "DSA", "Patil", "302"),
    _row(4, 720, "SY-B", "Maths", "Joshi", "302"),
]

load_dotenv()
URL = os.getenv("DATABASE_URL") or f"sqlite:///{Path(__file__).resolve().parents[1] / 'classrescue.db'}"
engine = create_engine(re.sub(r"^postgres(ql)?://", "postgresql+psycopg://", URL))

TABLES = {
    "teachers": "name TEXT PRIMARY KEY", "rooms": "name TEXT PRIMARY KEY, is_lab INTEGER",
    "classes": "name TEXT PRIMARY KEY", "subjects": "name TEXT PRIMARY KEY",
    "qualifications": "teacher TEXT, subject TEXT, PRIMARY KEY (teacher, subject)",
    "sessions": 'id INTEGER PRIMARY KEY, "start" INTEGER, "end" INTEGER, "group" TEXT, subject TEXT, teacher TEXT, room TEXT, lab INTEGER',
    "disruptions": 'id INTEGER PRIMARY KEY, message TEXT, resource TEXT, type TEXT, "start" INTEGER, "end" INTEGER',
    "suggestions": "id INTEGER PRIMARY KEY, suggestion_id TEXT, status TEXT",
    "notifications": "id INTEGER PRIMARY KEY, session_id INTEGER, title TEXT, text TEXT UNIQUE, reason TEXT",
    "history": "id INTEGER PRIMARY KEY, status TEXT, time TEXT, session TEXT, disruption TEXT, before TEXT, after TEXT",
}
MUTABLE = ["sessions", "disruptions", "suggestions", "notifications", "history"]
state: dict = {}
_lock = threading.RLock()
_depth = 0


def _insert(conn, table, row):
    cols = ", ".join(f'"{k}"' for k in row)
    values = ", ".join(f":{k}" for k in row)
    conn.execute(text(f"INSERT INTO {table} ({cols}) VALUES ({values})"), row)


def _rows(conn, table, order="id"):
    return [dict(r) for r in conn.execute(text(f"SELECT * FROM {table} ORDER BY {order}")).mappings()]


def _seed(conn):
    """Insert sample data only when the database is empty."""
    if _rows(conn, "sessions"):
        return
    if not _rows(conn, "teachers", "name"):
        for name in TEACHERS:
            _insert(conn, "teachers", {"name": name})
        for name in ROOMS:
            _insert(conn, "rooms", {"name": name, "is_lab": int(name.startswith("Lab"))})
        for name in sorted({c["group"] for c in ORIGINAL}):
            _insert(conn, "classes", {"name": name})
        for name in sorted({c["subject"] for c in ORIGINAL}):
            _insert(conn, "subjects", {"name": name})
        for teacher, subject in sorted({(c["teacher"], c["subject"]) for c in ORIGINAL}):
            _insert(conn, "qualifications", {"teacher": teacher, "subject": subject})
    for c in ORIGINAL:
        _insert(conn, "sessions", {**c, "lab": int(c["lab"])})


def _load(conn):
    state["timetable"] = [{**c, "lab": bool(c["lab"])} for c in _rows(conn, "sessions")]
    state["disruptions"] = _rows(conn, "disruptions")
    state["decisions"] = _rows(conn, "suggestions")
    state["rejected"] = {d["suggestion_id"] for d in state["decisions"] if d["status"] == "rejected"}
    state["notifications"] = _rows(conn, "notifications")
    state["history"] = [{**h, "before": json.loads(h["before"]), "after": json.loads(h["after"])}
                        for h in _rows(conn, "history", "id DESC")]
    QUALIFICATIONS.clear()
    for q in _rows(conn, "qualifications", "teacher"):
        QUALIFICATIONS.setdefault(q["teacher"], []).append(q["subject"])


def _save(conn):
    for c in state["timetable"]:
        conn.execute(text('UPDATE sessions SET "start"=:start, "end"=:end, teacher=:teacher, room=:room WHERE id=:id'),
                     {k: c[k] for k in ("id", "start", "end", "teacher", "room")})
    new_rows = {"disruptions": state["disruptions"], "suggestions": state["decisions"],
                "notifications": state["notifications"], "history": state["history"]}
    for table, items in new_rows.items():
        saved = {r["id"] for r in _rows(conn, table)}
        for item in items:
            if item["id"] not in saved:
                row = dict(item)
                if table == "history":
                    row.update(before=json.dumps(row["before"]), after=json.dumps(row["after"]))
                _insert(conn, table, row)


def persisted(function):
    """Run one action in one transaction: any error rolls everything back."""
    @functools.wraps(function)
    def wrapper(*args, **kwargs):
        global _depth
        with _lock:
            if _depth:
                return function(*args, **kwargs)
            with engine.begin() as conn:
                _load(conn)
                _depth = 1
                try:
                    result = function(*args, **kwargs)
                    _save(conn)
                finally:
                    _depth = 0
            return result
    return wrapper


def init():
    with engine.begin() as conn:
        for name, columns in TABLES.items():
            conn.execute(text(f"CREATE TABLE IF NOT EXISTS {name} ({columns})"))
        _seed(conn)
        _load(conn)


def reset():
    with _lock, engine.begin() as conn:
        for table in MUTABLE:
            conn.execute(text(f"DELETE FROM {table}"))
        _seed(conn)
        _load(conn)


init()
