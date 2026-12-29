from datetime import datetime
from enum import StrEnum

from pydantic import BaseModel, ConfigDict, Field


class OpenIdeaStatus(StrEnum):
    DRAFT = "draft"
    IN_REVIEW = "in_review"
    VALIDATED = "validated"
    ARCHIVED = "archived"


CONVERTED = "converted"


class IdeaInput(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    title: str = Field(min_length=1, max_length=200)
    description: str = ""
    problem: str = ""
    solution: str = ""
    audience: str = ""
    tags: list[str] = Field(default_factory=list, max_length=30)


class IdeaUpdate(IdeaInput):
    status: OpenIdeaStatus | None = None


class IdeaView(IdeaInput):
    model_config = ConfigDict(from_attributes=True)

    id: int
    status: str
    created_at: datetime
    updated_at: datetime
    project_slug: str | None = None
    project_deleted: bool = False
