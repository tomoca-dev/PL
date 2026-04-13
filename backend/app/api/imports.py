from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.models import Product, User
from app.services.audit import write_audit_log

router = APIRouter(prefix="/imports", tags=["imports"])


@router.post("/csv-preview")
async def import_csv_preview(file: UploadFile = File(...), db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    if not file.filename.endswith((".csv", ".txt")):
        raise HTTPException(status_code=400, detail="Only CSV/TXT preview is supported in this starter version")
    content = (await file.read()).decode("utf-8", errors="ignore").splitlines()
    header = content[0].split(",") if content else []
    rows = [row.split(",") for row in content[1:6]]
    write_audit_log(db, actor=user.email, action="import_preview", entity_type="file", entity_id=file.filename, metadata_json={"columns": header})
    return {"filename": file.filename, "columns": header, "sample_rows": rows}


@router.post("/sample-products")
def seed_sample_products(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    created = []
    samples = [
        Product(sku="SKU-ALPHA", name="Alpha Desk Lamp", category="Lighting", region="EMEA", price=89, units_sold=1200, discounts=2500, variable_costs={"materials": 18000, "labor": 9500, "shipping": 4100}, fixed_costs={"marketing": 6500, "support": 2200, "warehouse": 1800}, finance_costs={"fx": 600, "interest": 250}),
        Product(sku="SKU-BETA", name="Beta Chair", category="Furniture", region="North America", price=240, units_sold=430, discounts=1200, variable_costs={"materials": 31000, "labor": 11000, "shipping": 2800}, fixed_costs={"marketing": 4200, "support": 1300, "warehouse": 2400}, finance_costs={"fx": 350, "interest": 550}),
    ]
    for item in samples:
        exists = db.query(Product).filter(Product.sku == item.sku).first()
        if not exists:
            db.add(item)
            created.append(item.sku)
    db.commit()
    write_audit_log(db, actor=user.email, action="seed_sample_data", entity_type="product", entity_id=",".join(created) or "none")
    return {"created": created}
