from __future__ import annotations

from statistics import mean

from app.models.models import Product


def _sum_values(data: dict) -> float:
    return float(sum(float(v) for v in data.values()))


def compute_profitability(product: Product) -> dict:
    revenue = float(product.price * product.units_sold - product.discounts)
    variable_costs = _sum_values(product.variable_costs)
    fixed_costs = _sum_values(product.fixed_costs)
    finance_costs = _sum_values(product.finance_costs)

    gross_profit = revenue - variable_costs
    contribution_margin = revenue - variable_costs
    contribution_margin_pct = (contribution_margin / revenue * 100) if revenue else 0
    ebit = gross_profit - fixed_costs
    net_profit = ebit - finance_costs
    net_margin_pct = (net_profit / revenue * 100) if revenue else 0

    units = max(product.units_sold, 1)
    price_per_unit = revenue / units if units else 0
    variable_per_unit = variable_costs / units if units else 0
    contribution_per_unit = price_per_unit - variable_per_unit
    break_even_units = int((fixed_costs + finance_costs) / contribution_per_unit) + 1 if contribution_per_unit > 0 else 0

    driver_weights = {
        "logistics": float(product.metadata_json.get("abc_logistics_weight", 0.18)),
        "marketing": float(product.metadata_json.get("abc_marketing_weight", 0.22)),
        "support": float(product.metadata_json.get("abc_support_weight", 0.10)),
        "warehousing": float(product.metadata_json.get("abc_warehousing_weight", 0.07)),
    }
    abc_costs = {
        "logistics": round(variable_costs * driver_weights["logistics"], 2),
        "marketing": round(fixed_costs * driver_weights["marketing"], 2),
        "support": round(fixed_costs * driver_weights["support"], 2),
        "warehousing": round(variable_costs * driver_weights["warehousing"], 2),
    }

    return {
        "revenue": round(revenue, 2),
        "variable_costs": round(variable_costs, 2),
        "fixed_costs": round(fixed_costs, 2),
        "finance_costs": round(finance_costs, 2),
        "gross_profit": round(gross_profit, 2),
        "contribution_margin": round(contribution_margin, 2),
        "contribution_margin_pct": round(contribution_margin_pct, 2),
        "ebit": round(ebit, 2),
        "net_profit": round(net_profit, 2),
        "net_margin_pct": round(net_margin_pct, 2),
        "break_even_units": break_even_units,
        "abc_costs": abc_costs,
    }


def portfolio_summary(products: list[Product]) -> dict:
    metrics = [compute_profitability(p) for p in products]
    if not metrics:
        return {"products": 0, "revenue": 0, "net_profit": 0, "average_net_margin_pct": 0}
    return {
        "products": len(products),
        "revenue": round(sum(m["revenue"] for m in metrics), 2),
        "net_profit": round(sum(m["net_profit"] for m in metrics), 2),
        "average_net_margin_pct": round(mean(m["net_margin_pct"] for m in metrics), 2),
        "loss_making_products": sum(1 for m in metrics if m["net_profit"] < 0),
    }
