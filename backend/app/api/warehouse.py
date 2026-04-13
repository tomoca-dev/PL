from fastapi import APIRouter, Depends

from app.api.deps import get_current_user
from app.models.models import User

router = APIRouter(prefix="/warehouse", tags=["warehouse"])


@router.get("/supported")
def supported_warehouses(_: User = Depends(get_current_user)):
    return {
        "warehouses": [
            {"name": "BigQuery", "status": "adapter_stub"},
            {"name": "Snowflake", "status": "adapter_stub"},
            {"name": "Redshift", "status": "adapter_stub"},
        ]
    }
