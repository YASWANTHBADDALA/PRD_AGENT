# Return of Funds Backend (FastAPI + LangGraph)

## Setup

```bash
python -m venv .venv
. .venv/Scripts/activate  # Windows PowerShell: .venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```

API:

- GET `/health`
- GET `/api/version`
- GET `/api/samples/scenario-a`
- POST `/api/run`
- POST `/api/comms/preview/a`

## Sample Request (Scenario A)

```json
{
  "case": {
    "case_id": "PI-2025-00918",
    "status": "Ready to refund",
    "channel": "Online",
    "customer": { "name": "Acme Pty Ltd", "email": "ap@acme.com.au" },
    "original_payment": {
      "mt103_ref": "CBA/2025-08-14/789654",
      "mt202cov_ref": "COV/2025-08-14/112233",
      "currency": "USD",
      "amount": 6500.0
    },
    "return": {
      "sds_id": "SDS-2025-09-22-004-776512",
      "message_type": "pacs.004",
      "reason_code": "AC01",
      "returned_amount": { "currency": "USD", "value": 6470.0 },
      "nostro_account": "NOSTRO_USD_BOFA",
      "nostro_credit_ref": "NOSTRO_CR_2025-09-22_993311"
    },
    "controls": {
      "sanctions": false,
      "markets": false,
      "amendments_active": false
    }
  },
  "fx": { "as_of": "2025-09-23", "pair": "USD/AUD", "rate": 1.4925 }
}
```
