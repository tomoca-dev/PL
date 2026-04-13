from collections import defaultdict
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.models import Alert, AuditLog, Product, User
from app.schemas.common import AuditLogRead
from app.schemas.forecasting import ForecastResponse
from app.services.forecasting import simple_trend_forecast
from app.services.profitability import compute_profitability, portfolio_summary

router = APIRouter(prefix="/analytics", tags=["analytics"])


class NLQueryRequest(BaseModel):
    query: str


@router.get("/dashboard")
def dashboard(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    products = db.query(Product).all()
    summary = portfolio_summary(products)
    by_region = defaultdict(float)
    by_channel = defaultdict(float)
    by_segment = defaultdict(float)
    for product in products:
        revenue = product.price * product.units_sold - product.discounts
        by_region[product.region] += revenue
        by_channel[product.channel] += revenue
        by_segment[product.customer_segment] += revenue
    return {"summary": summary, "revenue_by_region": by_region, "revenue_by_channel": by_channel, "revenue_by_segment": by_segment}


@router.get("/products/{product_id}/forecast", response_model=ForecastResponse)
def forecast_product(product_id: int, horizon_months: int = 6, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    points = simple_trend_forecast(product.price * max(product.units_sold, 1), horizon_months=horizon_months)
    return ForecastResponse(product_id=product.id, method="trend", horizon_months=horizon_months, points=points)


@router.post("/query")
def natural_language_query(payload: NLQueryRequest, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    q = payload.query.lower().strip()
    products = db.query(Product).all()
    product_metrics = [{"id": p.id, "sku": p.sku, "name": p.name, "region": p.region, "channel": p.channel, "segment": p.customer_segment, **compute_profitability(p)} for p in products]

    if "lost money" in q or "negative" in q or "loss" in q:
        rows = [p for p in product_metrics if p["net_profit"] < 0]
        return {"query_type": "loss_making_products", "count": len(rows), "rows": rows}
    if "best margin" in q or "highest margin" in q:
        rows = sorted(product_metrics, key=lambda x: x["net_margin_pct"], reverse=True)[:10]
        return {"query_type": "highest_margin", "count": len(rows), "rows": rows}
    if "by region" in q:
        agg = defaultdict(float)
        for p in product_metrics:
            agg[p["region"]] += p["net_profit"]
        return {"query_type": "net_profit_by_region", "rows": [{"region": k, "net_profit": round(v, 2)} for k, v in agg.items()]}
    if "by channel" in q:
        agg = defaultdict(float)
        for p in product_metrics:
            agg[p["channel"]] += p["net_profit"]
        return {"query_type": "net_profit_by_channel", "rows": [{"channel": k, "net_profit": round(v, 2)} for k, v in agg.items()]}
    return {
        "query_type": "fallback",
        "message": "Supported starters: loss-making products, highest margin, by region, by channel.",
        "sample_queries": [
            "Which products lost money?",
            "Show highest margin products",
            "Net profit by region",
            "Net profit by channel",
        ],
    }


@router.get("/alerts")
def list_alerts(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    return db.query(Alert).order_by(Alert.created_at.desc()).all()


@router.get("/audit", response_model=list[AuditLogRead])
def list_audit_logs(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    return db.query(AuditLog).order_by(AuditLog.created_at.desc()).limit(100).all()
