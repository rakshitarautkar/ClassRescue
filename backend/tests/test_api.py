import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


@pytest.fixture(autouse=True)
def clean():
    client.post("/api/reset-demo")


def report(message="Patil sir is on leave after 11."):
    return client.post("/api/disruptions", json={"message": message}).json()


def test_health_and_timetable():
    assert client.get("/api/health").json() == {"status": "ok"}
    assert len(client.get("/api/timetable").json()["timetable"]) == 4


@pytest.mark.parametrize("body", [{}, {"message": "   "}, {"message": "Patil away today", "type": "bus"},
                                  {"message": "Patil away today", "date": "2027-01-01"}])
def test_invalid_requests(body):
    assert client.post("/api/disruptions", json=body).status_code == 422


def test_submit_and_affected():
    assert report()["status"] == "recorded"
    assert client.get("/api/affected-classes").json()["affected_classes"][0]["id"] == 3
    assert len(client.get("/api/disruptions").json()["disruptions"]) == 1


def test_apply():
    url = f"/api/suggestions/{report()['suggestions'][0]['id']}/apply"
    assert client.post(url).json()["status"] == "unresolved"
    assert client.post(url, json={"confirm_qualification": True}).json()["status"] == "applied"
    assert client.get("/api/notifications").json()["notifications"]
    assert client.get("/api/history").json()["history"][0]["status"] == "applied"


def test_reject_and_unknown_id():
    sid = report()["suggestions"][0]["id"]
    assert client.post(f"/api/suggestions/{sid}/reject").json()["status"] == "rejected"
    assert client.post("/api/suggestions/nope/apply").status_code == 404
