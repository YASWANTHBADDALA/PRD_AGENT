from typing import Tuple, Dict, Any
from .models import CaseSnapshot, FXQuote, RefundInstruction, DestinationAmountFX, Money, DestinationAccount

FX_THRESHOLD_AUD = 300.0


def is_branch_channel(case: CaseSnapshot) -> bool:
    return case.channel.lower() == "branch"


def reason_is_clear(case: CaseSnapshot) -> bool:
    code = case.return_.reason_code.upper()
    unclear = {"NARR", "MS02"}
    return code not in unclear


def compute_fx_loss_aud(case: CaseSnapshot, fx: FXQuote) -> Tuple[float, float, float]:
    # fx.pair expected like "USD/AUD" or "EUR/AUD" and rate is units of AUD per 1 FCY
    returned_ccy = case.return_.returned_amount.currency
    original_amt_fcy = case.original_payment.amount
    returned_amt_fcy = case.return_.returned_amount.value

    if fx.pair.split("/")[0] != returned_ccy:
        raise ValueError(
            "FX quote base currency does not match returned currency")

    rate = fx.rate
    original_aud = original_amt_fcy * rate
    refund_now_aud = returned_amt_fcy * rate
    loss = max(0.0, original_aud - refund_now_aud)
    return loss, original_aud, refund_now_aud


def build_aud_refund(case: CaseSnapshot, fx: FXQuote, converted_value: float) -> RefundInstruction:
    dest = DestinationAccount(bsb="062-000", number="12345678", currency="AUD")

    return RefundInstruction(
        instruction_id=None,
        source_ledger=case.return_.nostro_account,
        source_amount=Money(currency=case.return_.returned_amount.currency,
                            value=case.return_.returned_amount.value),
        source_reference=case.return_.nostro_credit_ref,
        sender_ref_on_debit=case.return_.nostro_credit_ref,
        destination_account=dest,
        destination_amount_fx=DestinationAmountFX(
            from_currency=case.return_.returned_amount.currency,
            to_currency="AUD",
            fx_rate_used=fx.rate,
            converted_value=round(converted_value, 2),
        ),
        destination_amount=Money(
            currency="AUD", value=round(converted_value, 2)),
        case_link=case.case_id,
        maker_checker={"checker_required": True, "status": "PENDING"},
    )


def policy_gates(case: CaseSnapshot) -> Tuple[bool, Dict[str, Any]]:
    # Derived presence checks
    mt103_present = bool(case.original_payment.mt103_ref)
    mt202_present = bool(case.original_payment.mt202cov_ref)
    correct_payment_attached = mt103_present  # minimal proxy for attachment
    nostro_posted = bool(case.return_.nostro_credit_ref)

    # Core and extended policy gates
    gates = {
        "sanctions": case.controls.sanctions,
        "markets": case.controls.markets,
        "amendments_active": case.controls.amendments_active,
        "branch_channel": is_branch_channel(case),
        "reason_clear": reason_is_clear(case),
        # requirements
        "correct_payment_attached": correct_payment_attached,
        "mt103_present": mt103_present,
        "mt202_present": mt202_present,
        "nostro_posted": nostro_posted,
        # additional negative gates (default assumptions false)
        "prior_amendment_sent": False,
        "reason_is_cba_fca_return": False,
        "no_funds_due_to_charges": False,
        "remitter_account_closed": False,
        "value_date_return": False,
        "iban_invalid": False,
        "reason_internal_policy": False,
        "reason_correspondent_issue": False,
        "reason_wrong_currency": False,
        "client_amend_to_resend": False,
    }

    # Define blocking conditions for Scenario A
    blocking_conditions = [
        gates["sanctions"],
        gates["markets"],
        gates["amendments_active"],
        gates["branch_channel"],
        not gates["reason_clear"],
        not gates["correct_payment_attached"],
        not gates["mt103_present"],
        # mt202 may not exist for all; do not block if missing alone
        not gates["nostro_posted"],
        gates["prior_amendment_sent"],
        gates["reason_is_cba_fca_return"],
        gates["no_funds_due_to_charges"],
        gates["remitter_account_closed"],
        gates["value_date_return"],
        gates["iban_invalid"],
        gates["reason_internal_policy"],
        gates["reason_correspondent_issue"],
        gates["reason_wrong_currency"],
        gates["client_amend_to_resend"],
    ]

    eligible = not any(blocking_conditions)
    return eligible, gates
