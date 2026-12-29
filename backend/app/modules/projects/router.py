from datetime import UTC, datetime

from fastapi import APIRouter, HTTPException
from sqlalchemy import or_, select

from app.modules.auth.dependencies import DbSession, ReadUser, WriteUser
from app.modules.projects.models import Project
from app.modules.projects.schemas import (
    ProjectInput,
    ProjectStatus,
    ProjectType,
    ProjectUpdate,
    ProjectView,
)
from app.modules.projects.service import create_project, project_values

router = APIRouter(prefix="/projects", tags=["projects"])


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


@router.get("", response_model=list[ProjectView])
def list_projects(
    db: DbSession,
    user: ReadUser,
    q: str = "",
    status: ProjectStatus | None = None,
    type: ProjectType | None = None,
):
    query = visible_projects(user.id)
    if status is None:
        query = query.where(Project.status != ProjectStatus.ARCHIVED)
    else:
        query = query.where(Project.status == status)
    if type is not None:
        query = query.where(Project.type == type)
    if term := q.strip():
        query = query.where(
            or_(
                Project.name.icontains(term, autoescape=True),
                Project.description.icontains(term, autoescape=True),
            )
        )
    return db.scalars(
        query.order_by(Project.updated_at.desc(), Project.id.desc())
    ).all()


@router.post("", status_code=201, response_model=ProjectView)
def add_project(payload: ProjectInput, db: DbSession, user: WriteUser):
    project = create_project(db, user.id, payload)
    db.commit()
    return project


@router.get("/{slug}", response_model=ProjectView)
def get_project(slug: str, db: DbSession, user: ReadUser):
    return find_project(db, user.id, slug)


@router.put("/{slug}", response_model=ProjectView)
def update_project(slug: str, payload: ProjectUpdate, db: DbSession, user: WriteUser):
    project = find_project(db, user.id, slug, lock=True)
    for field, value in project_values(payload).items():
        setattr(project, field, value)
    db.commit()
    return project


@router.delete("/{slug}", status_code=204)
def delete_project(slug: str, db: DbSession, user: WriteUser):
    project = find_project(db, user.id, slug, lock=True)
    project.deleted_at = datetime.now(UTC)
    db.commit()
