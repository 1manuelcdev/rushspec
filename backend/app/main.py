from fastapi import FastAPI

from app.modules.auth.router import router as auth_router
from app.modules.health.router import router as health_router
from app.modules.ideas.router import router as ideas_router
from app.modules.projects.router import router as projects_router


def create_app() -> FastAPI:
    application = FastAPI(title="RushSpec")
    application.include_router(auth_router, prefix="/api")
    application.include_router(health_router, prefix="/api")
    application.include_router(ideas_router, prefix="/api")
    application.include_router(projects_router, prefix="/api")
    return application


app = create_app()
