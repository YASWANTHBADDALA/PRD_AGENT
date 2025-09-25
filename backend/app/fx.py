from datetime import datetime, timedelta
from enum import Enum
from typing import Optional, List, Dict, Tuple

from fastapi import APIRouter, HTTPException, status, Query

# ------------------------------
# Models (merged from fx_models)
# ------------------------------


class CurrencyCode(str, Enum):
    AUD = "AUD"
    USD = "USD"
    EUR = "EUR"
    GBP = "GBP"
    JPY = "JPY"
    CAD = "CAD"
    CHF = "CHF"
    CNY = "CNY"
    HKD = "HKD"
    SGD = "SGD"
    NZD = "NZD"
    INR = "INR"
    KRW = "KRW"
    THB = "THB"
    MYR = "MYR"
    IDR = "IDR"
    PHP = "PHP"
    VND = "VND"


class FXProvider(str, Enum):
    EXCHANGE_RATES_API = "exchange_rates_api"
    FIXER_IO = "fixer_io"
    CURRENCY_LAYER = "currency_layer"
    MOCK = "mock"


class ConversionRequest:
    def __init__(self, from_currency: CurrencyCode, to_currency: CurrencyCode, amount: float,
                 provider: Optional[FXProvider] = FXProvider.EXCHANGE_RATES_API,
                 date: Optional[datetime] = None):
        self.from_currency = from_currency
        self.to_currency = to_currency
        self.amount = amount
        self.provider = provider
        self.date = date


class ConversionResponse:
    def __init__(self, from_currency: CurrencyCode, to_currency: CurrencyCode, amount: float,
                 converted_amount: float, exchange_rate: float, provider: FXProvider,
                 timestamp: datetime, date_used: datetime):
        self.from_currency = from_currency
        self.to_currency = to_currency
        self.amount = amount
        self.converted_amount = converted_amount
        self.exchange_rate = exchange_rate
        self.provider = provider
        self.timestamp = timestamp
        self.date_used = date_used

    def model_dump(self) -> Dict:
        return {
            "from_currency": self.from_currency,
            "to_currency": self.to_currency,
            "amount": self.amount,
            "converted_amount": self.converted_amount,
            "exchange_rate": self.exchange_rate,
            "provider": self.provider,
            "timestamp": self.timestamp.isoformat(),
            "date_used": self.date_used.isoformat(),
        }


class RateRequest:
    def __init__(self, from_currency: CurrencyCode, to_currency: CurrencyCode,
                 provider: Optional[FXProvider] = FXProvider.EXCHANGE_RATES_API,
                 date: Optional[datetime] = None):
        self.from_currency = from_currency
        self.to_currency = to_currency
        self.provider = provider
        self.date = date


class RateResponse:
    def __init__(self, from_currency: CurrencyCode, to_currency: CurrencyCode, exchange_rate: float,
                 provider: FXProvider, timestamp: datetime, date_used: datetime):
        self.from_currency = from_currency
        self.to_currency = to_currency
        self.exchange_rate = exchange_rate
        self.provider = provider
        self.timestamp = timestamp
        self.date_used = date_used

    def model_dump(self) -> Dict:
        return {
            "from_currency": self.from_currency,
            "to_currency": self.to_currency,
            "exchange_rate": self.exchange_rate,
            "provider": self.provider,
            "timestamp": self.timestamp.isoformat(),
            "date_used": self.date_used.isoformat(),
        }


class FXLossRequest:
    def __init__(self, original_amount: float, original_currency: CurrencyCode, returned_amount: float,
                 returned_currency: CurrencyCode, original_rate: float, current_rate: float,
                 threshold_aud: float = 300.0):
        self.original_amount = original_amount
        self.original_currency = original_currency
        self.returned_amount = returned_amount
        self.returned_currency = returned_currency
        self.original_rate = original_rate
        self.current_rate = current_rate
        self.threshold_aud = threshold_aud


class FXLossCalculation:
    def __init__(self, original_amount: float, original_currency: CurrencyCode, returned_amount: float,
                 returned_currency: CurrencyCode, original_rate: float, current_rate: float,
                 original_aud_value: float, current_aud_value: float, fx_loss_aud: float,
                 threshold_aud: float, exceeds_threshold: bool):
        self.original_amount = original_amount
        self.original_currency = original_currency
        self.returned_amount = returned_amount
        self.returned_currency = returned_currency
        self.original_rate = original_rate
        self.current_rate = current_rate
        self.original_aud_value = original_aud_value
        self.current_aud_value = current_aud_value
        self.fx_loss_aud = fx_loss_aud
        self.threshold_aud = threshold_aud
        self.exceeds_threshold = exceeds_threshold

    def model_dump(self) -> Dict:
        return {
            "original_amount": self.original_amount,
            "original_currency": self.original_currency,
            "returned_amount": self.returned_amount,
            "returned_currency": self.returned_currency,
            "original_rate": self.original_rate,
            "current_rate": self.current_rate,
            "original_aud_value": self.original_aud_value,
            "current_aud_value": self.current_aud_value,
            "fx_loss_aud": self.fx_loss_aud,
            "threshold_aud": self.threshold_aud,
            "exceeds_threshold": self.exceeds_threshold,
        }


class ProviderStatus:
    def __init__(self, provider: FXProvider, available: bool, last_updated: Optional[datetime],
                 rate_limit_remaining: Optional[int], error_message: Optional[str]):
        self.provider = provider
        self.available = available
        self.last_updated = last_updated
        self.rate_limit_remaining = rate_limit_remaining
        self.error_message = error_message


class FXStatusResponse:
    def __init__(self, service_healthy: bool, providers: List[ProviderStatus], timestamp: datetime):
        self.service_healthy = service_healthy
        self.providers = providers
        self.timestamp = timestamp

    def model_dump(self) -> Dict:
        return {
            "service_healthy": self.service_healthy,
            "providers": [
                {
                    "provider": p.provider,
                    "available": p.available,
                    "last_updated": p.last_updated.isoformat() if p.last_updated else None,
                    "rate_limit_remaining": p.rate_limit_remaining,
                    "error_message": p.error_message,
                }
                for p in self.providers
            ],
            "timestamp": self.timestamp.isoformat(),
        }


# ------------------------------
# Service (merged from fx_service)
# ------------------------------


class FXService:
    def __init__(self):
        self.cache: Dict[str, Tuple[float, datetime]] = {}
        self.cache_ttl = timedelta(minutes=5)

    async def get_exchange_rate(self, request: RateRequest) -> RateResponse:
        cache_key = f"{request.from_currency}_{request.to_currency}_{request.provider}_{request.date or 'latest'}"
        if cache_key in self.cache:
            rate, ts = self.cache[cache_key]
            if datetime.utcnow() - ts < self.cache_ttl:
                return RateResponse(request.from_currency, request.to_currency, rate, request.provider,
                                    datetime.utcnow(), ts)

        rate = await self._get_rate_from_provider(request.from_currency, request.to_currency, request.provider)
        self.cache[cache_key] = (rate, datetime.utcnow())
        return RateResponse(request.from_currency, request.to_currency, rate, request.provider,
                            datetime.utcnow(), datetime.utcnow())

    async def convert_currency(self, request: ConversionRequest) -> ConversionResponse:
        rr = await self.get_exchange_rate(RateRequest(request.from_currency, request.to_currency, request.provider, request.date))
        converted_amount = round(request.amount * rr.exchange_rate, 2)
        return ConversionResponse(request.from_currency, request.to_currency, request.amount,
                                  converted_amount, rr.exchange_rate, rr.provider, datetime.utcnow(), rr.date_used)

    def calculate_fx_loss(self, request: FXLossRequest) -> FXLossCalculation:
        original_aud = round(request.original_amount *
                             request.original_rate, 2)
        current_aud = round(request.returned_amount * request.current_rate, 2)
        loss = max(0.0, round(original_aud - current_aud, 2))
        return FXLossCalculation(
            request.original_amount,
            request.original_currency,
            request.returned_amount,
            request.returned_currency,
            request.original_rate,
            request.current_rate,
            original_aud,
            current_aud,
            loss,
            request.threshold_aud,
            loss > request.threshold_aud,
        )

    async def get_service_status(self) -> FXStatusResponse:
        providers = []
        for p in FXProvider:
            try:
                await self.get_exchange_rate(RateRequest(CurrencyCode.USD, CurrencyCode.AUD, p))
                providers.append(ProviderStatus(
                    p, True, datetime.utcnow(), None, None))
            except Exception as e:  # pragma: no cover
                providers.append(ProviderStatus(p, False, None, None, str(e)))
        healthy = any(pp.available for pp in providers)
        return FXStatusResponse(healthy, providers, datetime.utcnow())

    async def _get_rate_from_provider(self, from_ccy: CurrencyCode, to_ccy: CurrencyCode, provider: FXProvider) -> float:
        if from_ccy == to_ccy:
            return 1.0
        mock = {
            "USD": {"AUD": 1.4925, "EUR": 0.92},
            "AUD": {"USD": 0.67, "EUR": 0.62},
            "EUR": {"AUD": 1.62, "USD": 1.08},
        }
        return mock.get(from_ccy.value, {}).get(to_ccy.value, 1.0)


fx_service = FXService()


# ---------------------------------
# Integration helpers (from fx_integration)
# ---------------------------------

async def get_fx_status() -> Dict:
    status = await fx_service.get_service_status()
    return status.model_dump()


# ---------------------------------
# API Router (merged from fx_api)
# ---------------------------------


router = APIRouter(prefix="/fx", tags=["Currency Exchange"])


@router.post("/convert", operation_id="convert_currency")
async def convert_currency(request: Dict):
    try:
        req = ConversionRequest(
            from_currency=CurrencyCode(request["from_currency"]),
            to_currency=CurrencyCode(request["to_currency"]),
            amount=float(request["amount"]),
            provider=FXProvider(request.get(
                "provider", FXProvider.EXCHANGE_RATES_API)),
        )
        resp = await fx_service.convert_currency(req)
        return resp.model_dump()
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.post("/rate", operation_id="get_exchange_rate")
async def get_exchange_rate(request: Dict):
    try:
        req = RateRequest(
            from_currency=CurrencyCode(request["from_currency"]),
            to_currency=CurrencyCode(request["to_currency"]),
            provider=FXProvider(request.get(
                "provider", FXProvider.EXCHANGE_RATES_API)),
        )
        resp = await fx_service.get_exchange_rate(req)
        return resp.model_dump()
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.get("/rate/{from_currency}/{to_currency}", operation_id="get_exchange_rate_simple")
async def get_exchange_rate_simple(from_currency: CurrencyCode, to_currency: CurrencyCode,
                                   provider: FXProvider = Query(default=FXProvider.EXCHANGE_RATES_API)):
    try:
        req = RateRequest(from_currency=from_currency,
                          to_currency=to_currency, provider=provider)
        resp = await fx_service.get_exchange_rate(req)
        return resp.model_dump()
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.post("/loss-calculation", operation_id="calculate_fx_loss")
async def calculate_fx_loss(request: Dict):
    try:
        req = FXLossRequest(
            original_amount=float(request["original_amount"]),
            original_currency=CurrencyCode(request["original_currency"]),
            returned_amount=float(request["returned_amount"]),
            returned_currency=CurrencyCode(request["returned_currency"]),
            original_rate=float(request["original_rate"]),
            current_rate=float(request["current_rate"]),
            threshold_aud=float(request.get("threshold_aud", 300.0)),
        )
        calc = fx_service.calculate_fx_loss(req)
        return calc.model_dump()
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.get("/status", operation_id="get_fx_status")
async def get_fx_status_api():
    try:
        return await get_fx_status()
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.get("/currencies", operation_id="get_supported_currencies")
async def get_supported_currencies():
    return [c.value for c in CurrencyCode]


@router.get("/providers", operation_id="get_fx_providers")
async def get_fx_providers():
    return [p.value for p in FXProvider]
