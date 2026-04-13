from pydantic import BaseModel, Field


class PaymentCheckoutRequest(BaseModel):
    provider: str
    amount: float
    currency: str = "ETB"
    product_id: int | None = None
    customer_name: str | None = None
    customer_phone: str | None = None
    callback_url: str | None = None
    return_url: str | None = None
    metadata_json: dict = Field(default_factory=dict)


class PaymentTransactionRead(BaseModel):
    id: int
    product_id: int | None = None
    provider: str
    provider_reference: str
    checkout_url: str | None = None
    amount: float
    currency: str
    customer_name: str | None = None
    customer_phone: str | None = None
    status: str
    metadata_json: dict = Field(default_factory=dict)
    raw_response_json: dict = Field(default_factory=dict)

    class Config:
        from_attributes = True


class WebhookPayload(BaseModel):
    event: str | None = None
    status: str | None = None
    provider_reference: str | None = None
    data: dict = Field(default_factory=dict)


class ReconcileRequest(BaseModel):
    provider: str
    settlement_date: str
    gross_amount: float
    fee_amount: float = 0
    currency: str = "ETB"
    metadata_json: dict = Field(default_factory=dict)
