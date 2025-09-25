from jinja2 import Template

a_template = Template(
    """Subject: Your payment refund has been processed – Case {{ case_id }}

Dear Valued Customer,

We are writing to inform you about the status of your recent international payment.

**Payment Details:**
• Original Payment: {{ fcy_ccy }} {{ "%.2f"|format(original_amt) }} sent on {{ sent_date }}
• Returned Amount: {{ fcy_ccy }} {{ "%.2f"|format(returned_amt) }}
• Return Reason: {{ reason }}

**Refund Processing:**
We have successfully processed your refund and credited your AUD account:
• Account: {{ aud_bsb }} {{ aud_number }}
• Refund Amount: AUD {{ "%.2f"|format(aud_amount) }}
• Reference: {{ nostro_ref }}

The refund amount has been calculated using today's exchange rate and should appear in your account within 1-2 business days.

**Next Steps:**
If you need to resend this payment with corrected details, please reply to this email or contact our International Payments team, and we'll be happy to assist you.

Thank you for banking with Commonwealth Bank.

Best regards,
International Payments Team
Commonwealth Bank of Australia

---
This is an automated message. Please do not reply directly to this email.
For assistance, contact us at international.payments@commbank.com.au or call 13 2221.
"""
)


def render_scenario_a(context: dict) -> str:
    return a_template.render(**context)
