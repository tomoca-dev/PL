from __future__ import annotations

from datetime import date


def simple_trend_forecast(current_value: float, horizon_months: int = 6, growth_rate_pct: float = 3.0) -> list[dict]:
    points = []
    base = current_value
    year = date.today().year
    month = date.today().month
    for i in range(1, horizon_months + 1):
        month_idx = month + i
        forecast_year = year + (month_idx - 1) // 12
        forecast_month = ((month_idx - 1) % 12) + 1
        base = base * (1 + growth_rate_pct / 100)
        points.append({"period": f"{forecast_year}-{forecast_month:02d}", "value": round(base, 2)})
    return points
