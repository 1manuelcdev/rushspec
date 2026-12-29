from datetime import date, datetime
from enum import StrEnum

from pydantic import AnyHttpUrl, BaseModel, ConfigDict, Field


class ProjectType(StrEnum):
    PERSONAL = "personal"
    COMMERCIAL = "commercial"


class ProjectStatus(StrEnum):
    PLANNING = "planning"
    SPECIFICATION = "specification"
    DEVELOPMENT = "development"
    COMPLETED = "completed"
    PAUSED = "paused"
    ARCHIVED = "archived"


class ProjectInput(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    name: str = Field(min_length=1, max_length=200)
    type: ProjectType
    description: str = ""
    client_name: str = ""
    objective: str = ""
    scope: str = ""
    out_of_scope: str = ""
    start_date: date | None = None
    estimated_due_date: date | None = None
    repository_url: AnyHttpUrl | None = None


class ProjectUpdate(ProjectInput):
    status: ProjectStatus


class ProjectView(ProjectUpdate):
    model_config = ConfigDict(from_attributes=True)

    slug: str
    idea_id: int | None
    created_at: datetime
    updated_at: datetime
