from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List, Literal


class Money(BaseModel):
    currency: str
    value: float


class DestinationAccount(BaseModel):
    bsb: str
    number: str
    currency: str


class Customer(BaseModel):
    name: str
    email: EmailStr


class OriginalPayment(BaseModel):
    mt103_ref: Optional[str] = None
    mt202cov_ref: Optional[str] = None
    currency: str
    amount: float


class ReturnInfo(BaseModel):
    sds_id: str
    message_type: str
    reason_code: str
    returned_amount: Money
    nostro_account: str
    nostro_credit_ref: str


class Controls(BaseModel):
    sanctions: bool
    markets: bool
    amendments_active: bool


class CaseSnapshot(BaseModel):
    case_id: str
    status: Literal["Ready to refund", "Other"]
    channel: Literal["Online", "Branch", "Other"]
    customer: Customer
    original_payment: OriginalPayment
    return_: ReturnInfo = Field(..., alias="return")
    controls: Controls

    class Config:
        populate_by_name = True


class FXQuote(BaseModel):
    as_of: str
    pair: str
    rate: float


class DestinationAmountFX(BaseModel):
    from_currency: str
    to_currency: str
    fx_rate_used: float
    converted_value: float


class RefundInstruction(BaseModel):
    instruction_id: Optional[str] = None
    instruction_type: Literal["REFUND"] = "REFUND"
    source_ledger: str
    source_amount: Money
    source_reference: Optional[str] = None
    sender_ref_on_debit: str
    destination_account: DestinationAccount
    destination_amount_fx: Optional[DestinationAmountFX] = None
    destination_amount: Optional[Money] = None
    case_link: str
    maker_checker: dict


class AuditEntry(BaseModel):
    case_id: str
    node: str
    decisions: dict
    artifacts: dict
    timestamp: str
