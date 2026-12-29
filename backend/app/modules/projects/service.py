import re
import unicodedata
from itertools import count

from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from app.modules.projects.models import Project
from app.modules.projects.schemas import ProjectInput, ProjectStatus


def project_values(payload: ProjectInput) -> dict:
    values = payload.model_dump()
    values["repository_url"] = (
        str(payload.repository_url) if payload.repository_url else None
    )
    return values


def create_project(
    db: Session, user_id: int, payload: ProjectInput, idea_id: int | None = None
) -> Project:
    ascii_name = (
        unicodedata.normalize("NFKD", payload.name).encode("ascii", "ignore").decode()
    )
    base = re.sub(r"[^a-z0-9]+", "-", ascii_name.lower()).strip("-")[:200].rstrip("-")
    base = base or "project"
    values = project_values(payload)
    for number in count(1):
        slug = base if number == 1 else f"{base}-{number}"
        project = db.scalar(
            insert(Project)
            .values(
                **values,
                slug=slug,
                user_id=user_id,
                idea_id=idea_id,
                status=ProjectStatus.PLANNING,
            )
            .on_conflict_do_nothing(index_elements=[Project.slug])
            .returning(Project)
        )
        if project is not None:
            return project
    raise AssertionError("Could not generate a project slug.")
