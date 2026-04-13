from datetime import datetime
from pydantic import BaseModel, ConfigDict


class ORMBase(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class Message(BaseModel):
    message: str


class AuditLogRead(ORMBase):
    id: int
    actor: str
    action: str
    entity_type: str
    entity_id: str
    before_json: dict | None = None
    after_json: dict | None = None
    metadata_json: dict = {}
    created_at: datetime
