from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.connectors.registry import CONNECTOR_REGISTRY
from app.db.session import get_db
from app.models.models import ConnectorConfig, User
from app.schemas.connectors import ConnectorCreate, ConnectorRead, ConnectorTestRequest
from app.services.audit import write_audit_log

router = APIRouter(prefix="/connectors", tags=["connectors"])


@router.get("/types")
def list_connector_types(_: User = Depends(get_current_user)):
    return {"connector_types": sorted(CONNECTOR_REGISTRY.keys()), "capabilities": [c.capabilities() for c in CONNECTOR_REGISTRY.values()]}


@router.get("", response_model=list[ConnectorRead])
def list_connectors(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    return db.query(ConnectorConfig).order_by(ConnectorConfig.id.desc()).all()


@router.post("", response_model=ConnectorRead)
def create_connector(payload: ConnectorCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    item = ConnectorConfig(**payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    write_audit_log(db, actor=user.email, action="connector_create", entity_type="connector", entity_id=str(item.id), after_json=payload.model_dump(exclude_none=True))
    return item


@router.post("/test")
async def test_connector(payload: ConnectorTestRequest, _: User = Depends(get_current_user)):
    connector = CONNECTOR_REGISTRY.get(payload.connector_type)
    if connector is None:
        return {"ok": False, "message": f"Unknown connector type: {payload.connector_type}"}
    response = await connector.request(payload.base_url, path=payload.path, headers=payload.headers, params=payload.params)
    return {"ok": 200 <= response["status_code"] < 300, "response": response}
