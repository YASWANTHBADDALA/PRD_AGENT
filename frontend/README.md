# Frontend (Funds Return Wizard)

This folder points to the frontend app under `../funds-return-wizard-main/funds-return-wizard-main`.

## Quick start

```bash
# From this folder
cd ../funds-return-wizard-main/funds-return-wizard-main
npm install
# set backend base URL
# PowerShell:
$env:VITE_API_BASE="http://127.0.0.1:8000"; npm run dev
```

The UI will be available at the Vite dev server URL (e.g., http://127.0.0.1:5173).

## Notes

- The app calls:
  - GET /health
  - GET /api/version
  - GET /api/samples/scenario-a
  - POST /api/run
  - POST /api/comms/preview/a
- Make sure the backend is running at `http://127.0.0.1:8000`.
