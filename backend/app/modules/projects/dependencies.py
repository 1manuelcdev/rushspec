from fastapi import HTTPException
from sqlalchemy import select

from app.modules.auth.dependencies import DbSession
from app.modules.projects.models import Project


def visible_projects(user_id: int):
    return select(Project).where(
        Project.user_id == user_id, Project.deleted_at.is_(None)
    )


def find_project(
    db: DbSession, user_id: int, slug: str, *, lock: bool = False
) -> Project:
    query = visible_projects(user_id).where(Project.slug == slug)
    project = db.scalar(query.with_for_update() if lock else query)
    if project is None:
        raise HTTPException(404, "Projeto indisponível.")
    return project
