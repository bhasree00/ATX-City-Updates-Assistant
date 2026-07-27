from fastapi import APIRouter, FastAPI
from pydantic import BaseModel

from atx_updates.config import get_settings


class LiveResponse(BaseModel):
    status: str
    version: str


settings = get_settings()
app = FastAPI(
    title="Austin Municipal Updates Assistant API",
    version=settings.app_version,
    docs_url="/docs" if settings.app_env != "production" else None,
)
router = APIRouter(prefix="/api/v1")


@router.get("/health/live", response_model=LiveResponse, tags=["health"])
def live() -> LiveResponse:
    return LiveResponse(status="ok", version=settings.app_version)


app.include_router(router)
