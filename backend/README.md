# Backend (FastAPI + LangGraph)

This folder contains the FastAPI backend under `./app`.

## Quick start

```bash
# From this folder
python -m venv .venv
. .venv/Scripts/activate  # Windows PowerShell: .venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn backend.main:app --reload
```

Health: http://127.0.0.1:8000/health
Docs: http://127.0.0.1:8000/docs

## Notes

- The FastAPI application instance is `app.main:app` under this folder.
- Endpoints are namespaced under `/api/*` as documented in the root README.
