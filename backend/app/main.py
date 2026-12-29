from fastapi import FastAPI

from app.modules.auth.router import router as auth_router
from app.modules.health.router import router as health_router


def create_app() -> FastAPI:
    application = FastAPI(title="RushSpec")
    application.include_router(auth_router, prefix="/api")
    application.include_router(health_router, prefix="/api")
    return application


app = create_app()
