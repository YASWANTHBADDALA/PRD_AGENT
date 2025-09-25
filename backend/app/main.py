from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .api import router as api_router
try:
    from .fx import router as fx_router  # consolidated FX
except Exception:  # fallback if module not present
    from .fx_api import router as fx_router  # type: ignore

app = FastAPI(title="RoF Backend", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api")
app.include_router(fx_router, prefix="/api")


@app.get("/health")
async def health():
    return {"status": "ok"}
