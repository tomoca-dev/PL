# ProfitLens v2

ProfitLens v2 upgrades the original dashboard into a starter full-stack profitability platform.

## What is included

### Frontend
- React + TypeScript + Vite dashboard
- profitability views and scenario UI from the original demo
- build/test fixes retained from the previous cleanup

### Backend
- FastAPI service with OpenAPI docs
- JWT authentication
- product CRUD API
- profitability engine API
- forecasting endpoint
- Monte Carlo scenario endpoint
- import preview endpoint
- audit log storage
- alert rule engine
- connector registry for multiple external APIs
- warehouse adapter stubs

## 15-feature coverage

1. Real backend foundation: included through `backend/app`
2. Real financial data integration hooks: connector registry + connector configs
3. Advanced profitability engine: contribution margin, break-even, ABC-style allocations
4. Forecasting and predictive AI starter: trend forecast endpoint
5. Scenario simulation engine: deterministic + Monte Carlo simulation
6. Real data import engine starter: CSV preview + sample seed endpoint
7. Audit and governance: audit log model and write hooks
8. Security: JWT auth and user roles on records
9. Real-time dashboard: frontend API-ready; backend can be extended with websockets next
10. Performance and scalability path: service split and warehouse adapters
11. Better visualization path: frontend remains chart-ready
12. Natural language finance queries: architecture prepared, not fully implemented
13. Alert system: rule-driven alerts endpoint
14. Data warehouse integration: adapter stubs for BigQuery/Snowflake/Redshift
15. Mobile/dashboard/API flexibility: frontend remains responsive and backend is API-first

## Important note

This package is a strong **starter implementation** of the 15 features, not a finished SAP-scale enterprise product. The main goal here is to turn the original demo into a real platform foundation that can be extended.

## Run the frontend

```bash
npm install
npm run build
npm run dev
```

## Run the backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

Docs will be available at `/docs`.

## Default backend login

- email: `admin@profitlens.local`
- password: `admin123`

## Example backend flow

1. `POST /api/v1/auth/login`
2. `POST /api/v1/imports/sample-products`
3. `GET /api/v1/products`
4. `GET /api/v1/products/{id}/profitability`
5. `POST /api/v1/scenarios/products/{id}/run`
6. `GET /api/v1/analytics/dashboard`
7. `POST /api/v1/connectors/test`

## Multi-API support

The system now accepts different APIs through the connector registry. Supported starter connector types:
- generic_rest
- quickbooks
- shopify
- netsuite
- stripe

The fastest path for adding another API is:
1. add a connector class in `backend/app/connectors/registry.py`
2. store credentials/config in `connector_configs`
3. call `/api/v1/connectors/test`

## Suggested next implementation wave

- real ERP/e-commerce OAuth flows
- websocket updates
- background jobs with Celery/Redis
- LLM-backed NL-to-SQL finance assistant
- warehouse sync jobs
- row-level access control


## Ethiopia connector pack added in v3

This build now includes integration-ready payment adapters and API endpoints for:
- telebirr
- Chapa
- CBE Birr
- SantimPay
- ArifPay
- M-PESA Ethiopia

Important: these are merchant-integration starters. Production activation still requires the official provider onboarding process, real credentials, callback URLs, webhook secrets, compliance checks, and live settlement testing.

Useful backend endpoints:
- `GET /api/v1/payments/providers`
- `POST /api/v1/payments/checkout`
- `POST /api/v1/payments/webhooks/{provider}`
- `GET /api/v1/payments/transactions`
- `POST /api/v1/payments/reconcile`
- `POST /api/v1/analytics/query`
- `GET /ws/alerts`

Recommended Ethiopia rollout path:
1. Start with Chapa for fastest multi-method coverage.
2. Add direct telebirr once official merchant API credentials are approved.
3. Add direct bank/wallet integrations only where fees or reconciliation requirements justify it.


## Supabase connection in this build

This ZIP now includes direct frontend Supabase wiring using the native Supabase REST endpoints, so you do **not** need an extra SDK package just to enable auth.

Supported in this build:
- Supabase sign up
- Supabase sign in
- session restore from local storage
- profile preference sync for theme and currency
- optional organization bootstrap through the `create_organization_for_current_user` RPC

Frontend env variables:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

If Supabase env vars are absent, the app falls back to the backend JWT auth flow.
