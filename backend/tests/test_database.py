from app import database as db, notice, service


def test_both_disruptions_persist():
    db.reset()
    first = service.report("Patil sir is on leave after 11.")["suggestions"][0]
    service.apply(first["id"], True)
    second = service.report("Lab 2 PCs are down today.")["suggestions"][0]
    service.apply(second["id"])
    db.state.clear()
    db.init()  # same as a backend restart; must not reseed
    rows = service.timetable()
    assert rows[2]["teacher"] == "Deshmukh" and (rows[1]["room"], rows[1]["time"]) == ("Lab 1", "12–1")
    assert len(rows) == 4 and len(service.history()) == 2 and len(service.notifications()) == 2


def test_failed_apply_rolls_back(monkeypatch=None):
    db.reset()
    item = service.report("Lab 2 is down today")["suggestions"][0]
    original = notice.build

    def fail(*args):
        raise RuntimeError("forced failure")

    notice.build = fail
    try:
        service.apply(item["id"])
    except RuntimeError:
        pass
    finally:
        notice.build = original
    assert service.timetable()[1]["room"] == "Lab 2" and service.history() == []


def test_end_time_is_respected():
    db.reset()
    result = service.report("Patil is unavailable from 10 to 11")
    assert [c["id"] for c in result["affected_classes"]] == [1]
