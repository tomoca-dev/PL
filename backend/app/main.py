import asyncio
from fastapi import Depends, FastAPI, WebSocket
from fastapi.middleware.cors import CORSMiddleware

from app.api import analytics, auth, connectors, imports, payments, products, scenarios, supabase, warehouse
from app.api.deps import get_current_user
from app.core.config import settings
from app.db.session import Base, engine, SessionLocal
from app.models.models import Alert, User
from app.services.security import hash_password

app = FastAPI(title=settings.app_name, version="3.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in settings.cors_origins.split(",") if origin.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix=settings.api_v1_prefix)
app.include_router(products.router, prefix=settings.api_v1_prefix)
app.include_router(analytics.router, prefix=settings.api_v1_prefix)
app.include_router(scenarios.router, prefix=settings.api_v1_prefix)
app.include_router(imports.router, prefix=settings.api_v1_prefix)
app.include_router(connectors.router, prefix=settings.api_v1_prefix)
app.include_router(payments.router, prefix=settings.api_v1_prefix)
app.include_router(warehouse.router, prefix=settings.api_v1_prefix)
app.include_router(supabase.router, prefix=settings.api_v1_prefix)


@app.on_event("startup")
def on_startup():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        admin = db.query(User).filter(User.email == "admin@profitlens.local").first()
        if not admin:
            db.add(User(email="admin@profitlens.local", full_name="ProfitLens Admin", hashed_password=hash_password("admin123"), role="owner"))
            db.commit()
    finally:
        db.close()


@app.get("/")
def root():
    return {
        "name": settings.app_name,
        "docs": "/docs",
        "openapi": "/openapi.json",
        "version": "3.0.0",
    }


@app.websocket("/ws/alerts")
async def alerts_stream(websocket: WebSocket):
    await websocket.accept()
    try:
        while True:
            db = SessionLocal()
            try:
                open_alerts = db.query(Alert).filter(Alert.is_open == True).count()  # noqa: E712
                latest = db.query(Alert).order_by(Alert.id.desc()).first()
                await websocket.send_json({
                    "open_alerts": open_alerts,
                    "latest_alert": latest.title if latest else None,
                })
            finally:
                db.close()
            await asyncio.sleep(5)
    except Exception:
        await websocket.close()


@app.get(f"{settings.api_v1_prefix}/system/routes")
def list_system_routes(_: User = Depends(get_current_user)):
    routes = []
    for route in app.routes:
        methods = sorted(list(getattr(route, "methods", []) or []))
        path = getattr(route, "path", None)
        if path and methods:
            routes.append({"path": path, "name": getattr(route, "name", None), "methods": methods})
    return {"routes": routes}
