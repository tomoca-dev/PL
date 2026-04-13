from __future__ import annotations

import random
from statistics import mean


def _scale_dict(values: dict, factor: float) -> dict:
    return {k: float(v) * factor for k, v in values.items()}


def apply_scenario(product, req) -> dict:
    adjusted_price = product.price * (1 + req.price_delta_pct / 100)
    adjusted_units = int(product.units_sold * (1 + req.units_delta_pct / 100))
    adjusted_variable = _scale_dict(product.variable_costs, 1 + req.variable_cost_delta_pct / 100)
    adjusted_fixed = _scale_dict(product.fixed_costs, 1 + req.fixed_cost_delta_pct / 100)
    adjusted_finance = _scale_dict(product.finance_costs, 1 + req.finance_cost_delta_pct / 100)

    from app.services.profitability import compute_profitability
    from types import SimpleNamespace

    adjusted_product = SimpleNamespace(
        price=adjusted_price,
        units_sold=adjusted_units,
        discounts=product.discounts,
        variable_costs=adjusted_variable,
        fixed_costs=adjusted_fixed,
        finance_costs=adjusted_finance,
    )
    return compute_profitability(adjusted_product)


def monte_carlo(product, req) -> dict:
    outcomes = []
    for _ in range(max(req.iterations, 50)):
        from types import SimpleNamespace
        from app.services.profitability import compute_profitability

        price = product.price * (1 + random.uniform(-req.price_volatility_pct, req.price_volatility_pct) / 100)
        units = max(0, int(product.units_sold * (1 + random.uniform(-req.demand_volatility_pct, req.demand_volatility_pct) / 100)))
        variable_factor = 1 + random.uniform(-req.cost_volatility_pct, req.cost_volatility_pct) / 100
        simulated = SimpleNamespace(
            price=price,
            units_sold=units,
            discounts=product.discounts,
            variable_costs={k: float(v) * variable_factor for k, v in product.variable_costs.items()},
            fixed_costs=product.fixed_costs,
            finance_costs=product.finance_costs,
        )
        outcomes.append(compute_profitability(simulated)["net_profit"])

    outcomes.sort()
    return {
        "iterations": len(outcomes),
        "expected_net_profit": round(mean(outcomes), 2),
        "p10": round(outcomes[max(0, int(len(outcomes) * 0.1) - 1)], 2),
        "p50": round(outcomes[max(0, int(len(outcomes) * 0.5) - 1)], 2),
        "p90": round(outcomes[max(0, int(len(outcomes) * 0.9) - 1)], 2),
        "loss_probability_pct": round(100 * sum(1 for x in outcomes if x < 0) / len(outcomes), 2),
    }
