from sqlalchemy.orm import Session

from app.models.models import Alert, Product
from app.services.profitability import compute_profitability


def evaluate_product_alerts(db: Session, product: Product) -> list[Alert]:
    metrics = compute_profitability(product)
    alerts = []

    rules = []
    if metrics["net_margin_pct"] < 5:
        rules.append(("high", "Low net margin", f"{product.name} has a net margin of {metrics['net_margin_pct']}%"))
    if metrics["break_even_units"] > max(product.units_sold, 1) * 1.2:
        rules.append(("medium", "Break-even risk", f"{product.name} needs {metrics['break_even_units']} units to break even."))
    if metrics["net_profit"] < 0:
        rules.append(("high", "Loss-making product", f"{product.name} is currently loss-making."))

    for severity, title, message in rules:
        alert = Alert(product_id=product.id, severity=severity, title=title, message=message, source="rules")
        db.add(alert)
        alerts.append(alert)
    db.commit()
    for alert in alerts:
        db.refresh(alert)
    return alerts
