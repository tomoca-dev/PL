from pydantic import BaseModel, Field


class ProductBase(BaseModel):
    sku: str
    name: str
    category: str = "General"
    channel: str = "Direct"
    region: str = "Global"
    customer_segment: str = "All"
    currency: str = "USD"
    price: float = 0
    units_sold: int = 0
    discounts: float = 0
    variable_costs: dict = Field(default_factory=dict)
    fixed_costs: dict = Field(default_factory=dict)
    finance_costs: dict = Field(default_factory=dict)
    metadata_json: dict = Field(default_factory=dict)


class ProductCreate(ProductBase):
    pass


class ProductUpdate(BaseModel):
    name: str | None = None
    category: str | None = None
    channel: str | None = None
    region: str | None = None
    customer_segment: str | None = None
    currency: str | None = None
    price: float | None = None
    units_sold: int | None = None
    discounts: float | None = None
    variable_costs: dict | None = None
    fixed_costs: dict | None = None
    finance_costs: dict | None = None
    metadata_json: dict | None = None


class ProductRead(ProductBase):
    id: int

    class Config:
        from_attributes = True


class ProfitabilityRead(BaseModel):
    revenue: float
    variable_costs: float
    fixed_costs: float
    finance_costs: float
    gross_profit: float
    contribution_margin: float
    contribution_margin_pct: float
    ebit: float
    net_profit: float
    net_margin_pct: float
    break_even_units: int
    abc_costs: dict
