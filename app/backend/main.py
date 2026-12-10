from fastapi import FastAPI, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import uuid

app = FastAPI(title="QuoteCompare API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

ORDERS_DB: dict[str, dict] = {}


class LoginRequest(BaseModel):
    email: str
    password: str


class QuoteRequest(BaseModel):
    region: str  # "DE-BY", "DE-HE", "DE-BE"
    tier: str    # "basic", "standard", "premium"
    months: int  # 12 or 24


class OrderRequest(BaseModel):
    provider_id: str
    provider_name: str
    monthly_price: float
    customer_email: str
    tier: str


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/api/auth/login")
def login(payload: LoginRequest):
    if not payload.email or len(payload.password) < 4:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    return {
        "access_token": f"jwt-mock-{uuid.uuid4().hex[:12]}",
        "token_type": "bearer",
        "user": {"email": payload.email, "role": "customer"},
    }


@app.get("/api/providers/rates")
def live_provider_rates():
    return {
        "source": "live-feed",
        "multipliers": {"basic": 1.0, "standard": 1.35, "premium": 1.75},
    }


@app.post("/api/quotes/calculate")
def calculate_quotes(payload: QuoteRequest):
    region_base = {"DE-BY": 42.0, "DE-HE": 39.0, "DE-BE": 45.0}.get(payload.region, 40.0)
    tier_mult = {"basic": 1.0, "standard": 1.35, "premium": 1.75}.get(payload.tier, 1.0)
    duration_discount = 0.9 if payload.months >= 24 else 1.0

    base_monthly = round(region_base * tier_mult * duration_discount, 2)

    quotes = [
        {
            "provider_id": "prov-aegis",
            "provider_name": "Aegis Direct",
            "monthly_price": base_monthly,
            "deductible": 150 if payload.tier != "premium" else 0,
            "rating": 4.8,
        },
        {
            "provider_id": "prov-nordstern",
            "provider_name": "NordStern Tariff",
            "monthly_price": round(base_monthly * 1.08, 2),
            "deductible": 0,
            "rating": 4.9,
        },
        {
            "provider_id": "prov-klaro",
            "provider_name": "Klaro Eco",
            "monthly_price": round(base_monthly * 0.92, 2),
            "deductible": 300,
            "rating": 4.5,
        },
    ]
    return {"region": payload.region, "tier": payload.tier, "months": payload.months, "quotes": quotes}


@app.post("/api/orders", status_code=201)
def create_order(payload: OrderRequest, authorization: Optional[str] = Header(default=None)):
    order_id = f"ORD-{uuid.uuid4().hex[:8].upper()}"
    order_record = {
        "order_id": order_id,
        "status": "CONFIRMED",
        "webhook_dispatched": True,
        "authenticated_session": bool(authorization),
        **payload.model_dump(),
    }
    ORDERS_DB[order_id] = order_record
    return order_record


@app.get("/api/orders/{order_id}")
def get_order(order_id: str):
    order = ORDERS_DB.get(order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order
