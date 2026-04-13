from types import SimpleNamespace

from app.services.profitability import compute_profitability


def test_compute_profitability():
    product = SimpleNamespace(
        price=100,
        units_sold=100,
        discounts=200,
        variable_costs={"materials": 3000, "labor": 1000},
        fixed_costs={"marketing": 500, "support": 500},
        finance_costs={"interest": 100},
    )
    result = compute_profitability(product)
    assert result["revenue"] == 9800
    assert result["net_profit"] == 5200
