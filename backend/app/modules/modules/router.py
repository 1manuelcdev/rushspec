from fastapi import APIRouter, HTTPException
from sqlalchemy import func, select, update

from app.modules.auth.dependencies import DbSession, ReadUser, WriteUser
from app.modules.modules.models import Module
from app.modules.modules.schemas import ModuleInput, ModuleOrder, ModuleView
from app.modules.projects.dependencies import find_project
from app.modules.requirements.models import Requirement

router = APIRouter(
    prefix="/projects/{project_slug}/modules", tags=["modules"]
)


def find_module(db: DbSession, project_id: int, module_id: int) -> Module:
    module = db.scalar(
        select(Module).where(
            Module.id == module_id, Module.project_id == project_id
        )
    )
    if module is None:
        raise HTTPException(404, "Módulo indisponível.")
    return module


def ordered_modules(db: DbSession, project_id: int) -> list[Module]:
    return list(
        db.scalars(
            select(Module)
            .where(Module.project_id == project_id)
            .order_by(Module.position, Module.id)
        )
    )


def set_positions(modules: list[Module]) -> None:
    for position, module in enumerate(modules, start=1):
        module.position = position


@router.get("", response_model=list[ModuleView])
def list_modules(project_slug: str, db: DbSession, user: ReadUser):
    project = find_project(db, user.id, project_slug)
    return ordered_modules(db, project.id)


@router.post("", status_code=201, response_model=ModuleView)
def create_module(
    project_slug: str, payload: ModuleInput, db: DbSession, user: WriteUser
):
    project = find_project(db, user.id, project_slug, lock=True)
    position = db.scalar(
        select(func.coalesce(func.max(Module.position), 0)).where(
            Module.project_id == project.id
        )
    )
    module = Module(
        project_id=project.id,
        name=payload.name,
        description=payload.description,
        position=position + 1,
    )
    db.add(module)
    db.commit()
    return module


@router.get("/{module_id}", response_model=ModuleView)
def get_module(project_slug: str, module_id: int, db: DbSession, user: ReadUser):
    project = find_project(db, user.id, project_slug)
    return find_module(db, project.id, module_id)


@router.put("/order", response_model=list[ModuleView])
def reorder_modules(
    project_slug: str, payload: ModuleOrder, db: DbSession, user: WriteUser
):
    project = find_project(db, user.id, project_slug, lock=True)
    if len(payload.module_ids) != len(set(payload.module_ids)):
        raise HTTPException(422, "A ordem contém módulos repetidos.")
    modules = ordered_modules(db, project.id)
    by_id = {module.id: module for module in modules}
    if set(payload.module_ids) != set(by_id):
        raise HTTPException(422, "A ordem deve incluir todos os módulos do projeto.")
    reordered = [by_id[module_id] for module_id in payload.module_ids]
    set_positions(reordered)
    db.commit()
    return ordered_modules(db, project.id)


@router.patch("/{module_id}", response_model=ModuleView)
def update_module(
    project_slug: str,
    module_id: int,
    payload: ModuleInput,
    db: DbSession,
    user: WriteUser,
):
    project = find_project(db, user.id, project_slug, lock=True)
    module = find_module(db, project.id, module_id)
    module.name = payload.name
    module.description = payload.description
    db.commit()
    return module


@router.delete("/{module_id}", status_code=204)
def delete_module(project_slug: str, module_id: int, db: DbSession, user: WriteUser):
    project = find_project(db, user.id, project_slug, lock=True)
    module = find_module(db, project.id, module_id)
    db.execute(
        update(Requirement)
        .where(Requirement.module_id == module.id)
        .values(module_id=None, updated_at=func.now())
    )
    db.delete(module)
    modules = [item for item in ordered_modules(db, project.id) if item.id != module.id]
    set_positions(modules)
    db.commit()
