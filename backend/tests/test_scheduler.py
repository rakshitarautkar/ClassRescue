from app import database as db, service

PATIL = "Patil sir is on leave after 11."
LAB = "Lab 2 PCs are down today."


def first(message):
    db.reset()
    return service.report(message)["suggestions"][0]


def test_patil_affects_only_syb_dsa():
    s = first(PATIL)
    assert [c["id"] for c in service.affected()] == [3]
    assert s["proposed"]["teacher"] == "Deshmukh" and s["qualification"] == "unverified"
    assert service.timetable()[2]["teacher"] == "Patil"  # nothing applied automatically


def test_apply_needs_confirmation():
    s = first(PATIL)
    assert service.apply(s["id"])["status"] == "unresolved"
    assert service.apply(s["id"], True)["status"] == "applied"
    assert len(service.notifications()) == 1 and db.state["history"][0]["status"] == "applied"


def test_lab_moves_to_lab_1():
    s = first(LAB)
    assert (s["proposed"]["room"], s["proposed"]["time"]) == ("Lab 1", "12–1")
    assert service.apply(s["id"])["status"] == "applied"


def test_reject_gives_another_option():
    s = first(PATIL)
    result = service.reject(s["id"])
    assert result["suggestions"][0]["id"] != s["id"] and service.apply(s["id"]) is None


def test_second_disruption_repairs_earlier_fix():
    s = first(PATIL)
    service.apply(s["id"], True)
    again = service.report("Deshmukh is on leave today")["suggestions"][0]
    assert again["proposed"]["teacher"] == "Joshi"


def test_no_solution_is_admitted():
    db.reset()
    service.report(LAB)
    result = service.report("Lab 1 is down today")["suggestions"][0]
    assert result["status"] == "unresolved" and result["proposed"] is None
