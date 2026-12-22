"""Request bodies, validated by Pydantic."""
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field


class DisruptionIn(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")
    message: str = Field(min_length=5, max_length=300, examples=["Patil sir is on leave after 11."])
    type: Literal["teacher", "room"] | None = None
    date: Literal["2026-12-22"] = "2026-12-22"


class ApplyIn(BaseModel):
    confirm_qualification: bool = False
