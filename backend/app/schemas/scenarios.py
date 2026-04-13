from pydantic import BaseModel, Field


class ScenarioRunRequest(BaseModel):
    price_delta_pct: float = 0
    units_delta_pct: float = 0
    variable_cost_delta_pct: float = 0
    fixed_cost_delta_pct: float = 0
    finance_cost_delta_pct: float = 0
    iterations: int = 500
    price_volatility_pct: float = 5
    demand_volatility_pct: float = 8
    cost_volatility_pct: float = 6


class ScenarioResult(BaseModel):
    base: dict
    adjusted: dict
    monte_carlo: dict = Field(default_factory=dict)
