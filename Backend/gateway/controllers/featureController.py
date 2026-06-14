from fastapi import APIRouter, Header, HTTPException
import httpx
from datetime import datetime, timezone

router = APIRouter()

SPRING_FEATURE_URL = "http://localhost:8002/features"


def _token_from_headers(
        token: str | None,
        authorization: str | None
) -> str | None:

    if token:
        return token

    if authorization and authorization.lower().startswith("bearer "):
        return authorization[7:]

    return authorization


async def _request_feature_service(
        method: str,
        path: str,
        token: str,
        **kwargs
):

    try:

        async with httpx.AsyncClient(timeout=10.0) as client:

            response = await client.request(
                method,
                f"{SPRING_FEATURE_URL}{path}",
                headers={
                    "Token": token
                },
                **kwargs
            )

        try:
            body = response.json()
        except ValueError:
            body = {
                "message": response.text
            }

        if response.status_code >= 400:
            raise HTTPException(
                status_code=response.status_code,
                detail=body
            )

        return body

    except httpx.RequestError as e:

        raise HTTPException(
            status_code=502,
            detail=f"Feature service is not reachable at {SPRING_FEATURE_URL}: {str(e)}"
        )


def _require_token(token: str | None, authorization: str | None) -> str:
    resolved_token = _token_from_headers(token, authorization)

    if not resolved_token:
        raise HTTPException(
            status_code=401,
            detail="JWT Token Missing"
        )

    return resolved_token


@router.get("/health")
async def get_system_health():

    gateway_status = {
        "name": "FastAPI Gateway",
        "status": "UP",
        "detail": "Gateway is accepting requests"
    }

    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            response = await client.get(f"{SPRING_FEATURE_URL}/health")

        core_body = response.json()
        core_status = "UP" if response.status_code < 400 and core_body.get("status") == "UP" else "DEGRADED"
    except Exception as e:
        core_body = {
            "message": str(e),
            "services": {
                "coreService": "DOWN",
                "database": "UNKNOWN"
            }
        }
        core_status = "DOWN"

    services = [
        gateway_status,
        {
            "name": "Spring Boot Core",
            "status": core_body.get("services", {}).get("coreService", core_status),
            "detail": core_body.get("service", "Core service")
        },
        {
            "name": "PostgreSQL Database",
            "status": core_body.get("services", {}).get("database", "UNKNOWN"),
            "detail": "Primary analytics data store"
        }
    ]

    overall_status = "UP"

    if any(service["status"] == "DOWN" for service in services):
        overall_status = "DOWN"
    elif any(service["status"] in ["DEGRADED", "UNKNOWN"] for service in services):
        overall_status = "DEGRADED"

    return {
        "code": 200 if overall_status == "UP" else 503,
        "status": overall_status,
        "checkedAt": datetime.now(timezone.utc).isoformat(),
        "services": services,
        "summary": {
            "metricsCount": core_body.get("metricsCount", 0),
            "alertsCount": core_body.get("alertsCount", 0),
            "logsCount": core_body.get("logsCount", 0)
        }
    }


@router.get("/analytics/{page}/{size}")
async def get_analytics(
        page: int,
        size: int,
        token: str = Header(None),
        authorization: str = Header(None)
):
    return await _request_feature_service(
        "GET",
        f"/analytics/{page}/{size}",
        _require_token(token, authorization)
    )


@router.post("/analytics")
async def create_analytics_metric(
        metric: dict,
        token: str = Header(None),
        authorization: str = Header(None)
):
    return await _request_feature_service(
        "POST",
        "/analytics",
        _require_token(token, authorization),
        json=metric
    )


@router.get("/alerts/{page}/{size}")
async def get_alerts(
        page: int,
        size: int,
        token: str = Header(None),
        authorization: str = Header(None)
):
    return await _request_feature_service(
        "GET",
        f"/alerts/{page}/{size}",
        _require_token(token, authorization)
    )


@router.post("/alerts")
async def create_alert(
        alert: dict,
        token: str = Header(None),
        authorization: str = Header(None)
):
    return await _request_feature_service(
        "POST",
        "/alerts",
        _require_token(token, authorization),
        json=alert
    )


@router.get("/logs/{page}/{size}")
async def get_logs(
        page: int,
        size: int,
        token: str = Header(None),
        authorization: str = Header(None)
):
    return await _request_feature_service(
        "GET",
        f"/logs/{page}/{size}",
        _require_token(token, authorization)
    )


@router.post("/logs")
async def create_log(
        log: dict,
        token: str = Header(None),
        authorization: str = Header(None)
):
    return await _request_feature_service(
        "POST",
        "/logs",
        _require_token(token, authorization),
        json=log
    )


@router.get("/configuration/{page}/{size}")
async def get_configuration(
        page: int,
        size: int,
        token: str = Header(None),
        authorization: str = Header(None)
):
    return await _request_feature_service(
        "GET",
        f"/configuration/{page}/{size}",
        _require_token(token, authorization)
    )


@router.post("/configuration")
async def save_configuration(
        configuration: dict,
        token: str = Header(None),
        authorization: str = Header(None)
):
    return await _request_feature_service(
        "POST",
        "/configuration",
        _require_token(token, authorization),
        json=configuration
   )
