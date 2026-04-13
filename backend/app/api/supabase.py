from fastapi import APIRouter
from app.core.config import settings

router = APIRouter(prefix='/supabase', tags=['supabase'])

@router.get('/health')
def supabase_health():
    return {
        'configured': bool(getattr(settings, 'supabase_url', '') and getattr(settings, 'supabase_service_role_key', '')),
        'supabase_url': getattr(settings, 'supabase_url', ''),
    }
