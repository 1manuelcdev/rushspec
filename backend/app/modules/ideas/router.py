from fastapi import APIRouter, HTTPException
from sqlalchemy import or_, select

from app.modules.auth.dependencies import DbSession, ReadUser, WriteUser
from app.modules.ideas.models import Idea
from app.modules.ideas.schemas import (
    CONVERTED,
    IdeaInput,
    IdeaUpdate,
    IdeaView,
    OpenIdeaStatus,
)
from app.modules.projects.models import Project
from app.modules.projects.schemas import ProjectInput, ProjectView
from app.modules.projects.service import create_project

router = APIRouter(prefix="/ideas", tags=["ideas"])


def find_idea(db: DbSession, user_id: int, idea_id: int, *, lock: bool = False) -> Idea:
    query = select(Idea).where(Idea.id == idea_id, Idea.user_id == user_id)
    idea = db.scalar(query.with_for_update() if lock else query)
    if idea is None:
        raise HTTPException(404, "Ideia indisponível.")
    return idea


def idea_view(idea: Idea, project: Project | None = None) -> IdeaView:
    return IdeaView.model_validate(idea).model_copy(
        update={
            "project_slug": project.slug
            if project and project.deleted_at is None
            else None,
            "project_deleted": project is not None and project.deleted_at is not None,
        }
    )


@router.get("", response_model=list[IdeaView])
def list_ideas(
    db: DbSession, user: ReadUser, q: str = "", status: str | None = None, tag: str = ""
):
    query = (
        select(Idea, Project)
        .outerjoin(
            Project, (Project.idea_id == Idea.id) & (Project.user_id == Idea.user_id)
        )
        .where(Idea.user_id == user.id)
    )
    if status is None:
        query = query.where(Idea.status != OpenIdeaStatus.ARCHIVED)
    else:
        if status != CONVERTED and status not in {
            item.value for item in OpenIdeaStatus
        }:
            raise HTTPException(422, "Status de ideia inválido.")
        query = query.where(Idea.status == status)
    if term := q.strip():
        query = query.where(
            or_(
                Idea.title.icontains(term, autoescape=True),
                Idea.description.icontains(term, autoescape=True),
            )
        )
    if term := tag.strip():
        query = query.where(Idea.tags.contains([term]))
    return [
        idea_view(idea, project)
        for idea, project in db.execute(
            query.order_by(Idea.updated_at.desc(), Idea.id.desc())
        )
    ]


@router.post("", status_code=201, response_model=IdeaView)
def add_idea(payload: IdeaInput, db: DbSession, user: WriteUser):
    idea = Idea(**payload.model_dump(), status=OpenIdeaStatus.DRAFT, user_id=user.id)
    db.add(idea)
    db.commit()
    return idea_view(idea)


def linked_project(
    db: DbSession, idea: Idea, *, lock: bool = False
) -> Project | None:
    query = select(Project).where(
        Project.idea_id == idea.id, Project.user_id == idea.user_id
    )
    return db.scalar(query.with_for_update() if lock else query)


@router.get("/{idea_id}", response_model=IdeaView)
def get_idea(idea_id: int, db: DbSession, user: ReadUser):
    idea = find_idea(db, user.id, idea_id)
    return idea_view(idea, linked_project(db, idea))


@router.put("/{idea_id}", response_model=IdeaView)
def update_idea(idea_id: int, payload: IdeaUpdate, db: DbSession, user: WriteUser):
    idea = find_idea(db, user.id, idea_id, lock=True)
    if payload.status is not None:
        if idea.status == CONVERTED:
            raise HTTPException(409, "O status da ideia convertida é permanente.")
        idea.status = payload.status
    for field, value in payload.model_dump(exclude={"status"}).items():
        setattr(idea, field, value)
    db.commit()
    return idea_view(idea, linked_project(db, idea))


@router.delete("/{idea_id}", status_code=204)
def delete_idea(idea_id: int, db: DbSession, user: WriteUser):
    idea = find_idea(db, user.id, idea_id, lock=True)
    if idea.status == CONVERTED:
        project = linked_project(db, idea, lock=True)
        if project is None or project.deleted_at is None:
            raise HTTPException(
                409, "Exclua o projeto vinculado antes de excluir esta ideia."
            )
        project.idea_id = None
        db.flush()
    db.delete(idea)
    db.commit()


@router.post("/{idea_id}/convert", status_code=201, response_model=ProjectView)
def convert_idea(idea_id: int, payload: ProjectInput, db: DbSession, user: WriteUser):
    idea = find_idea(db, user.id, idea_id, lock=True)
    if idea.status == CONVERTED:
        raise HTTPException(409, "Esta ideia já foi convertida.")
    if idea.status == OpenIdeaStatus.ARCHIVED:
        raise HTTPException(409, "Reabra a ideia antes de convertê-la.")
    project = create_project(db, user.id, payload, idea_id=idea.id)
    idea.status = CONVERTED
    db.commit()
    return project
