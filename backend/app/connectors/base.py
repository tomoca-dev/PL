from __future__ import annotations

from uuid import uuid4
import httpx

from app.core.config import settings


class BaseConnector:
    name = "base"
    label = "Base"
    country = "Global"
    category = "generic"
    status = "starter"
    notes = None

    def capabilities(self) -> dict:
        return {
            "code": self.name,
            "label": self.label,
            "country": self.country,
            "category": self.category,
            "status": self.status,
            "notes": self.notes,
        }

    async def request(self, base_url: str, path: str = "/", headers: dict | None = None, params: dict | None = None) -> dict:
        async with httpx.AsyncClient(timeout=settings.external_api_timeout_seconds) as client:
            response = await client.get(f"{base_url.rstrip('/')}{path}", headers=headers or {}, params=params or {})
            return {
                "status_code": response.status_code,
                "headers": dict(response.headers),
                "body_preview": response.text[:1000],
            }

    async def initiate_payment(self, payload: dict) -> dict:
        provider_ref = f"{self.name.upper()}-{uuid4().hex[:16]}"
        return {
            "ok": True,
            "provider_reference": provider_ref,
            "checkout_url": payload.get("return_url") or payload.get("callback_url"),
            "status": "pending",
            "provider_payload": payload,
        }

    async def verify_payment(self, transaction: dict) -> dict:
        return {"ok": True, "status": transaction.get("status", "pending"), "provider_reference": transaction.get("provider_reference")}

    async def parse_webhook(self, payload: dict) -> dict:
        return {
            "provider_reference": payload.get("provider_reference") or payload.get("tx_ref") or payload.get("trx_ref"),
            "status": payload.get("status") or payload.get("event") or "pending",
            "raw": payload,
        }
