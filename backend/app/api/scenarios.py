from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.models import Product, Scenario, User
from app.schemas.scenarios import ScenarioResult, ScenarioRunRequest
from app.services.audit import write_audit_log
from app.services.profitability import compute_profitability
from app.services.scenario_engine import apply_scenario, monte_carlo

router = APIRouter(prefix="/scenarios", tags=["scenarios"])


@router.post("/products/{product_id}/run", response_model=ScenarioResult)
def run_scenario(product_id: int, payload: ScenarioRunRequest, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    result = {
        "base": compute_profitability(product),
        "adjusted": apply_scenario(product, payload),
        "monte_carlo": monte_carlo(product, payload),
    }
    scenario = Scenario(product_id=product.id, name="API scenario", assumptions=payload.model_dump(), result_json=result)
    db.add(scenario)
    db.commit()
    db.refresh(scenario)
    write_audit_log(db, actor=user.email, action="scenario_run", entity_type="scenario", entity_id=str(scenario.id), after_json=payload.model_dump())
    return result
