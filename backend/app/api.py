from fastapi import APIRouter, Body, HTTPException
from .models import CaseSnapshot, FXQuote
from .graph import WorkflowState, build_graph
from .comms import render_scenario_a
from .fx import get_fx_status
from .services import policy_gates

router = APIRouter()
compiled = build_graph()


@router.get("/version")
async def version():
    fx_status = await get_fx_status()
    return {
        "service": "rof-backend",
        "version": "0.1.0",
        "scenarios": ["A"],
        "fx_agent": fx_status
    }


@router.get("/samples/scenario-a")
async def sample_a():
    return {
        "case": {
            "case_id": "PI-2025-00918",
            "status": "Ready to refund",
            "channel": "Online",
            "customer": {"name": "Acme Pty Ltd", "email": "ap@acme.com.au"},
            "original_payment": {
                "mt103_ref": "CBA/2025-08-14/789654",
                "mt202cov_ref": "COV/2025-08-14/112233",
                "currency": "USD",
                "amount": 6500.0,
            },
            "return": {
                "sds_id": "SDS-2025-09-22-004-776512",
                "message_type": "pacs.004",
                "reason_code": "AC01",
                "returned_amount": {"currency": "USD", "value": 6470.0},
                "nostro_account": "NOSTRO_USD_BOFA",
                "nostro_credit_ref": "NOSTRO_CR_2025-09-22_993311",
            },
            "controls": {"sanctions": False, "markets": False, "amendments_active": False},
        },
        "fx": {"as_of": "2025-09-23", "pair": "USD/AUD", "rate": 1.4925},
    }


@router.post("/run", operation_id="run_workflow")
async def run_workflow(payload: dict = Body(...)):
    try:
        case = CaseSnapshot.model_validate(payload.get("case"))
        fx = FXQuote.model_validate(payload.get("fx"))
        base_ccy, quote_ccy = fx.pair.split("/")
        if base_ccy != case.return_.returned_amount.currency or quote_ccy != "AUD":
            raise HTTPException(
                status_code=400, detail="FX pair must be <returned_ccy>/AUD")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"validation_failed: {e}")

    state = WorkflowState(case=case, fx=fx)
    try:
        final = compiled.invoke(state)
        final_dict = dict(final)
        return {"result": final_dict.get("result"), "audit": final_dict.get("audit")}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/comms/preview/a")
async def comms_preview_a(payload: dict = Body(...)):
    try:
        ctx = payload["context"]
        email_content = render_scenario_a(ctx)
        # Return as plain text instead of JSON
        from fastapi.responses import PlainTextResponse
        return PlainTextResponse(content=email_content, media_type="text/plain")
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/policy/gates/pretty", operation_id="get_policy_gates_pretty")
async def get_policy_gates_pretty(payload: dict = Body(...)):
    """Return policy gates with human-friendly statuses and ordering.

    - PASS: gate requirement satisfied (e.g., reason_clear=True)
    - NOT_APPLICABLE: blocking gate not triggered (e.g., sanctions=False)
    - FAIL: gate requirement failed (only shown if present)

    Passed items are returned first, followed by NOT_APPLICABLE, then FAIL.
    """
    try:
        case = CaseSnapshot.model_validate(payload.get("case"))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"validation_failed: {e}")

    _, gates = policy_gates(case)

    def label(key: str, value: bool) -> str:
        # Blocker gates: value True means triggered (bad); False means not applicable
        blocker_keys = {
            "sanctions",
            "markets",
            "amendments_active",
            "branch_channel",
        }
        if key in blocker_keys:
            return "NOT_APPLICABLE" if value is False else "FAIL"

        # Positive gate(s)
        if key == "reason_clear":
            return "PASS" if value is True else "FAIL"

        # Default fallback
        return "PASS" if value else "NOT_APPLICABLE"

    items = [{"gate": k, "value": v, "status": label(
        k, v)} for k, v in gates.items()]

    order = {"PASS": 0, "NOT_APPLICABLE": 1, "FAIL": 2}
    items.sort(key=lambda x: (order.get(x["status"], 99), x["gate"]))

    return {"items": items}


@router.get("/policy/gates/keys", operation_id="list_policy_gate_keys")
async def list_policy_gate_keys():
    # Keep in sync with services.policy_gates
    keys = [
        "sanctions",
        "markets",
        "amendments_active",
        "branch_channel",
        "reason_clear",
        "correct_payment_attached",
        "mt103_present",
        "mt202_present",
        "nostro_posted",
        "prior_amendment_sent",
        "reason_is_cba_fca_return",
        "no_funds_due_to_charges",
        "remitter_account_closed",
        "value_date_return",
        "iban_invalid",
        "reason_internal_policy",
        "reason_correspondent_issue",
        "reason_wrong_currency",
        "client_amend_to_resend",
    ]
    return {"keys": keys}
