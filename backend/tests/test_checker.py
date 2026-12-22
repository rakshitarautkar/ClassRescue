from copy import deepcopy
from app import database as db
from app.checker import check_timetable, overlaps, validate_change


def test_interval_overlap():
    assert overlaps(660, 720, 690, 750) and not overlaps(600, 660, 660, 720)


def test_original_has_no_clash():
    assert check_timetable(db.ORIGINAL) == []


def test_teacher_room_and_class_clashes():
    for key in ("teacher", "room", "group"):
        t = deepcopy(db.ORIGINAL)
        t[2][key] = t[1][key]
        word = "Class" if key == "group" else key.title()
        assert any(p.startswith(f"{word} clash") for p in check_timetable(t))


def test_lab_needs_lab():
    bad = {**db.ORIGINAL[1], "room": "303"}
    assert any("wrong kind" in r for r in validate_change(bad, db.ORIGINAL, []))
