from .main import app
from .api import router as api_router

app.include_router(api_router, prefix="/api")
