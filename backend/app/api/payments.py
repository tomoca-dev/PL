from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.connectors.registry import CONNECTOR_REGISTRY
from app.db.session import get_db
from app.models.models import PaymentTransaction, Product, SettlementRecord, User
from app.schemas.payments import PaymentCheckoutRequest, PaymentTransactionRead, ReconcileRequest, WebhookPayload
from app.services.audit import write_audit_log

router = APIRouter(prefix="/payments", tags=["payments"])


@router.get("/providers")
def list_payment_providers(_: User = Depends(get_current_user)):
    providers = [connector.capabilities() for connector in CONNECTOR_REGISTRY.values() if connector.category == "payments"]
    return {"providers": sorted(providers, key=lambda x: x["code"])}


@router.get("/transactions", response_model=list[PaymentTransactionRead])
def list_transactions(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    return db.query(PaymentTransaction).order_by(PaymentTransaction.id.desc()).limit(200).all()


@router.post("/checkout", response_model=PaymentTransactionRead)
async def create_checkout(payload: PaymentCheckoutRequest, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    connector = CONNECTOR_REGISTRY.get(payload.provider)
    if connector is None:
        raise HTTPException(status_code=404, detail="Unknown payment provider")
    if payload.product_id:
        product = db.query(Product).filter(Product.id == payload.product_id).first()
        if not product:
            raise HTTPException(status_code=404, detail="Product not found")
    result = await connector.initiate_payment(payload.model_dump())
    item = PaymentTransaction(
        product_id=payload.product_id,
        provider=payload.provider,
        provider_reference=result["provider_reference"],
        checkout_url=result.get("checkout_url"),
        amount=payload.amount,
        currency=payload.currency,
        customer_name=payload.customer_name,
        customer_phone=payload.customer_phone,
        status=result.get("status", "pending"),
        metadata_json=payload.metadata_json,
        raw_response_json=result,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    write_audit_log(db, actor=user.email, action="payment_checkout_create", entity_type="payment_transaction", entity_id=str(item.id), after_json={"provider": item.provider, "provider_reference": item.provider_reference, "amount": item.amount, "currency": item.currency})
    return item


@router.post("/webhooks/{provider}")
async def payment_webhook(provider: str, request: Request, db: Session = Depends(get_db)):
    connector = CONNECTOR_REGISTRY.get(provider)
    if connector is None:
        raise HTTPException(status_code=404, detail="Unknown payment provider")
    try:
        payload = await request.json()
    except Exception:
        payload = {}
    parsed = await connector.parse_webhook(payload)
    provider_reference = parsed.get("provider_reference")
    if provider_reference:
        txn = db.query(PaymentTransaction).filter(PaymentTransaction.provider_reference == provider_reference).first()
        if txn:
            txn.status = str(parsed.get("status", txn.status)).lower()
            txn.raw_response_json = parsed.get("raw", payload)
            db.commit()
            write_audit_log(db, actor=provider, action="payment_webhook", entity_type="payment_transaction", entity_id=str(txn.id), after_json={"status": txn.status, "provider_reference": txn.provider_reference})
    return {"ok": True, "parsed": parsed}


@router.post("/reconcile")
def reconcile(payload: ReconcileRequest, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    settlement = SettlementRecord(
        provider=payload.provider,
        settlement_date=payload.settlement_date,
        gross_amount=payload.gross_amount,
        fee_amount=payload.fee_amount,
        net_amount=payload.gross_amount - payload.fee_amount,
        currency=payload.currency,
        metadata_json=payload.metadata_json,
    )
    db.add(settlement)
    db.commit()
    db.refresh(settlement)
    write_audit_log(db, actor=user.email, action="payment_reconcile", entity_type="settlement_record", entity_id=str(settlement.id), after_json={"provider": settlement.provider, "net_amount": settlement.net_amount, "currency": settlement.currency})
    return {"ok": True, "settlement_id": settlement.id, "net_amount": settlement.net_amount}
