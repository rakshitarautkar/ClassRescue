"""REST API. Run: python -m uvicorn app.main:app --reload"""
import os
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from . import database as db, service
from .models import ApplyIn, DisruptionIn

load_dotenv()
app = FastAPI(title="ClassRescue API", version="1.0.0")
origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
app.add_middleware(CORSMiddleware, allow_origins=origins.split(","),
                   allow_methods=["GET", "POST"], allow_headers=["Content-Type"])


def found(result):
    if result is None:
        raise HTTPException(404, "Suggestion not found or out of date. Fetch /api/suggestions again.")
    return result


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.post("/api/disruptions")
def create_disruption(body: DisruptionIn):
    return service.report(body.message, body.type)


@app.get("/api/disruptions")
def get_disruptions():
    return {"disruptions": service.disruptions()}


@app.get("/api/timetable")
def get_timetable():
    return {"date": db.DATE, "timetable": service.timetable()}


@app.get("/api/affected-classes")
def get_affected():
    return {"affected_classes": service.affected()}


@app.get("/api/suggestions")
def get_suggestions():
    return {"suggestions": service.suggestions()}


@app.post("/api/suggestions/{id}/apply")
def apply_suggestion(id: str, body: ApplyIn | None = None):
    return found(service.apply(id, bool(body and body.confirm_qualification)))


@app.post("/api/suggestions/{id}/reject")
def reject_suggestion(id: str):
    return found(service.reject(id))


@app.get("/api/notifications")
def get_notifications():
    return {"notifications": service.notifications()}


@app.get("/api/history")
def get_history():
    return {"history": service.history()}


@app.post("/api/reset-demo")
def reset_demo():
    db.reset()
    return {"status": "reset", "timetable": service.timetable()}
