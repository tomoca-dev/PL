from pydantic import BaseModel


class ForecastPoint(BaseModel):
    period: str
    value: float


class ForecastResponse(BaseModel):
    product_id: int
    method: str
    horizon_months: int
    points: list[ForecastPoint]
