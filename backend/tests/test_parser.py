from app.parser import parse


def test_teacher_after_time():
    for text in ("Patil sir is on leave after 11.", "Patil sir won't be there post 11"):
        assert parse(text)["resource"] == "Patil" and parse(text)["start"] == 660


def test_lab_today():
    assert parse("Lab 2 PCs are down today.")["resource"] == "Lab 2"


def test_unclear_messages_ask():
    for text in ("Sir is absent today", "Patil sir is on leave", "Patil and Joshi are away today"):
        assert "question" in parse(text)
