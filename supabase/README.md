# Supabase wiring for K ProfitLens

This project is now wired to use Supabase **authentication and profile preferences** from the frontend when these variables are present:

```env
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
```

## What works in this build
- sign up with Supabase Auth
- sign in with Supabase Auth
- restore Supabase session on refresh
- save profile preferences back to `public.profiles`
  - `default_currency`
  - `theme`
  - `full_name`
- optional organization bootstrap via `create_organization_for_current_user`

## SQL requirement
Run your Supabase schema first, especially:
- `public.profiles`
- `public.organizations`
- `public.organization_members`
- `public.create_organization_for_current_user(...)`

If the org RPC is not installed yet, auth still works and the UI will continue.

## Fallback behavior
If Supabase env vars are missing, the frontend falls back to the FastAPI backend auth.
