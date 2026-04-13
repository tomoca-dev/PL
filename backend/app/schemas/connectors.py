from pydantic import BaseModel, Field


class ConnectorCreate(BaseModel):
    name: str
    connector_type: str
    base_url: str
    auth_type: str = "api_key"
    config_json: dict = Field(default_factory=dict)
    enabled: bool = True


class ConnectorRead(ConnectorCreate):
    id: int

    class Config:
        from_attributes = True


class ConnectorTestRequest(BaseModel):
    connector_type: str
    base_url: str
    path: str = "/"
    headers: dict = Field(default_factory=dict)
    params: dict = Field(default_factory=dict)


class ProviderCapabilityRead(BaseModel):
    code: str
    label: str
    country: str
    category: str
    status: str
    notes: str | None = None
