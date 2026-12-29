from datetime import UTC, datetime

from fastapi import APIRouter, HTTPException
from sqlalchemy import or_, select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import selectinload

from app.modules.auth.dependencies import DbSession, ReadUser, WriteUser
from app.modules.modules.models import Module
from app.modules.projects.dependencies import find_project
from app.modules.requirements.models import (
    AcceptanceCriterion,
    Requirement,
    RequirementCounter,
)
from app.modules.requirements.schemas import (
    RequirementInput,
    RequirementPriority,
    RequirementStatus,
    RequirementType,
    RequirementView,
)

router = APIRouter(
    prefix="/projects/{project_slug}/requirements", tags=["requirements"]
)


def find_requirement(db: DbSession, project_id: int, requirement_id: int) -> Requirement:
    requirement = db.scalar(
        select(Requirement)
        .options(selectinload(Requirement.acceptance_criteria))
        .where(
            Requirement.id == requirement_id, Requirement.project_id == project_id
        )
    )
    if requirement is None:
        raise HTTPException(404, "Requisito indisponível.")
    return requirement


def ensure_module(db: DbSession, project_id: int, module_id: int | None) -> None:
    if module_id is None:
        return
    if db.scalar(
        select(Module.id).where(
            Module.id == module_id, Module.project_id == project_id
        )
    ) is None:
        raise HTTPException(422, "Selecione um módulo deste projeto.")


def requirement_view(requirement: Requirement, project_slug: str) -> RequirementView:
    return RequirementView(
        id=requirement.id,
        project_slug=project_slug,
        module_id=requirement.module_id,
        module_name=None,
        identifier=requirement.identifier,
        type=requirement.type,
        title=requirement.title,
        description=requirement.description,
        priority=requirement.priority,
        status=requirement.status,
        acceptance_criteria=[item.text for item in requirement.acceptance_criteria],
        created_at=requirement.created_at,
        updated_at=requirement.updated_at,
    )


def requirement_with_module(
    db: DbSession, requirement: Requirement, project_slug: str
) -> RequirementView:
    view = requirement_view(requirement, project_slug)
    module_name = (
        db.scalar(select(Module.name).where(Module.id == requirement.module_id))
        if requirement.module_id is not None
        else None
    )
    return view.model_copy(update={"module_name": module_name})


def reserve_identifier(
    db: DbSession, project_id: int, requirement_type: RequirementType
) -> tuple[int, str]:
    db.execute(
        insert(RequirementCounter)
        .values(project_id=project_id, type=requirement_type.value, last_value=0)
        .on_conflict_do_nothing(
            index_elements=[RequirementCounter.project_id, RequirementCounter.type]
        )
    )
    counter = db.scalar(
        select(RequirementCounter)
        .where(
            RequirementCounter.project_id == project_id,
            RequirementCounter.type == requirement_type.value,
        )
        .with_for_update()
    )
    if counter is None:
        raise RuntimeError("Contador de identificadores indisponível.")
    counter.last_value += 1
    identifier = f"{requirement_type.value}-{counter.last_value:03d}"
    return counter.last_value, identifier


def replace_criteria(requirement: Requirement, criteria: list[str]) -> None:
    current = requirement.acceptance_criteria
    for position, text in enumerate(criteria, start=1):
        if position <= len(current):
            current[position - 1].text = text
        else:
            current.append(AcceptanceCriterion(text=text, position=position))
    del current[len(criteria) :]
    requirement.updated_at = datetime.now(UTC)


@router.get("", response_model=list[RequirementView])
def list_requirements(
    project_slug: str,
    db: DbSession,
    user: ReadUser,
    q: str = "",
    type: RequirementType | None = None,
    module_id: int | None = None,
    priority: RequirementPriority | None = None,
    status: RequirementStatus | None = None,
):
    project = find_project(db, user.id, project_slug)
    query = (
        select(Requirement, Module.name)
        .outerjoin(Module, Module.id == Requirement.module_id)
        .options(selectinload(Requirement.acceptance_criteria))
        .where(Requirement.project_id == project.id)
    )
    if type is not None:
        query = query.where(Requirement.type == type.value)
    if module_id is not None:
        query = query.where(Requirement.module_id == module_id)
    if priority is not None:
        query = query.where(Requirement.priority == priority.value)
    if status is not None:
        query = query.where(Requirement.status == status.value)
    if term := q.strip():
        query = query.where(
            or_(
                Requirement.identifier.icontains(term, autoescape=True),
                Requirement.title.icontains(term, autoescape=True),
                Requirement.description.icontains(term, autoescape=True),
            )
        )
    records = db.execute(
        query.order_by(Requirement.updated_at.desc(), Requirement.identifier)
    )
    return [
        requirement_view(requirement, project_slug).model_copy(
            update={"module_name": module_name}
        )
        for requirement, module_name in records
    ]


@router.post("", status_code=201, response_model=RequirementView)
def create_requirement(
    project_slug: str,
    payload: RequirementInput,
    db: DbSession,
    user: WriteUser,
):
    project = find_project(db, user.id, project_slug, lock=True)
    ensure_module(db, project.id, payload.module_id)
    sequence_number, identifier = reserve_identifier(db, project.id, payload.type)
    requirement = Requirement(
        project_id=project.id,
        module_id=payload.module_id,
        identifier=identifier,
        type=payload.type.value,
        sequence_number=sequence_number,
        title=payload.title,
        description=payload.description,
        priority=payload.priority.value,
        status=payload.status.value,
    )
    replace_criteria(requirement, payload.acceptance_criteria)
    db.add(requirement)
    db.commit()
    db.refresh(requirement)
    return requirement_with_module(db, requirement, project_slug)


@router.get("/{requirement_id}", response_model=RequirementView)
def get_requirement(
    project_slug: str, requirement_id: int, db: DbSession, user: ReadUser
):
    project = find_project(db, user.id, project_slug)
    requirement = find_requirement(db, project.id, requirement_id)
    return requirement_with_module(db, requirement, project_slug)


@router.patch("/{requirement_id}", response_model=RequirementView)
def update_requirement(
    project_slug: str,
    requirement_id: int,
    payload: RequirementInput,
    db: DbSession,
    user: WriteUser,
):
    project = find_project(db, user.id, project_slug, lock=True)
    requirement = find_requirement(db, project.id, requirement_id)
    if payload.type.value != requirement.type:
        raise HTTPException(409, "O tipo e o identificador do requisito são permanentes.")
    ensure_module(db, project.id, payload.module_id)
    requirement.module_id = payload.module_id
    requirement.title = payload.title
    requirement.description = payload.description
    requirement.priority = payload.priority.value
    requirement.status = payload.status.value
    replace_criteria(requirement, payload.acceptance_criteria)
    db.commit()
    db.refresh(requirement)
    return requirement_with_module(db, requirement, project_slug)


@router.delete("/{requirement_id}", status_code=204)
def delete_requirement(
    project_slug: str, requirement_id: int, db: DbSession, user: WriteUser
):
    project = find_project(db, user.id, project_slug, lock=True)
    requirement = find_requirement(db, project.id, requirement_id)
    db.delete(requirement)
    db.commit()
