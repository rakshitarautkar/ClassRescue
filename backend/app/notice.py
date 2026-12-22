"""Student notices built from a fixed template."""
from .checker import time_label


def build(old, new):
    place = lambda c: f"{time_label(c)}, {c['teacher']}, {c['room']}"
    return (f"📢 {new['group']} {new['subject']}, 22 Dec 2026. Now: {place(new)}. Earlier: {place(old)}.")
