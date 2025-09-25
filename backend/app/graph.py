from typing import Dict, Any
from langgraph.graph import StateGraph, END
from pydantic import BaseModel
from .models import CaseSnapshot, FXQuote, RefundInstruction, Money, DestinationAccount
from .services import (
    policy_gates,
    compute_fx_loss_aud,
    build_aud_refund,
    FX_THRESHOLD_AUD,
)


class WorkflowState(BaseModel):
    case: CaseSnapshot
    fx: FXQuote
    result: Dict[str, Any] = {}
    audit: Dict[str, Any] = {}


def node_policy(state: WorkflowState) -> WorkflowState:
    eligible, gates = policy_gates(state.case)
    state.audit["policy_gates"] = gates
    state.result["eligible"] = eligible
    return state


def node_fx(state: WorkflowState) -> WorkflowState:
    loss, original_aud, refund_now_aud = compute_fx_loss_aud(
        state.case, state.fx)
    state.audit["fx"] = {
        "loss_aud": round(loss, 2),
        "original_aud": round(original_aud, 2),
        "refund_now_aud": round(refund_now_aud, 2),
        "threshold": FX_THRESHOLD_AUD,
    }
    return state


def node_refund_aud(state: WorkflowState) -> WorkflowState:
    converted_value = state.audit["fx"]["refund_now_aud"]
    instr: RefundInstruction = build_aud_refund(
        state.case, state.fx, converted_value)
    state.result["refund_instruction"] = instr.model_dump()
    state.result["path"] = "AUD_REFUND"
    return state


def node_scenario3(state: WorkflowState) -> WorkflowState:
    state.result["path"] = "EXCEPTION_SCENARIO_3"
    state.result["note"] = "Attach outstanding Nostro item and SDS to case and route"
    return state


def route_policy(state: WorkflowState) -> str:
    if not state.result.get("eligible"):
        return "scenario3"
    return "fx_calc"


def route_fx(state: WorkflowState) -> str:
    loss = state.audit["fx"]["loss_aud"]
    if loss <= FX_THRESHOLD_AUD:
        return "refund_aud"
    return "scenario3"


def build_graph():
    g = StateGraph(WorkflowState)
    g.add_node("policy", node_policy)
    g.add_node("fx_calc", node_fx)
    g.add_node("refund_aud", node_refund_aud)
    g.add_node("scenario3", node_scenario3)

    g.set_entry_point("policy")
    g.add_conditional_edges("policy", route_policy, {
        "fx_calc": "fx_calc",
        "scenario3": "scenario3",
    })
    g.add_conditional_edges("fx_calc", route_fx, {
        "refund_aud": "refund_aud",
        "scenario3": "scenario3",
    })
    g.add_edge("refund_aud", END)
    g.add_edge("scenario3", END)
    return g.compile()
