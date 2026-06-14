from fastapi import APIRouter, Header, HTTPException
import httpx

router = APIRouter()

TASK_SERVICE_URL = "http://localhost:8003/task"


def _token_from_headers(token: str | None, authorization: str | None) -> str | None:
    if token:
        return token

    if authorization and authorization.lower().startswith("bearer "):
        return authorization[7:]

    return authorization


def _require_token(token: str | None, authorization: str | None) -> str:
    resolved_token = _token_from_headers(token, authorization)

    if not resolved_token:
        raise HTTPException(status_code=401, detail="JWT Token Missing")

    return resolved_token


async def _request_task_service(method: str, path: str, token: str, **kwargs):
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.request(
                method,
                f"{TASK_SERVICE_URL}{path}",
                headers={"Token": token},
                **kwargs,
            )

        try:
            body = response.json()
        except ValueError:
            body = {"message": response.text}

        if response.status_code >= 400:
            raise HTTPException(status_code=response.status_code, detail=body)

        return body

    except httpx.RequestError as e:
        raise HTTPException(
            status_code=502,
            detail=f"Task service is not reachable at {TASK_SERVICE_URL}: {str(e)}",
        )


@router.get("/getalltasks/{page}/{size}")
async def get_all_tasks(
    page: int,
    size: int,
    token: str = Header(None),
    authorization: str = Header(None),
):
    return await _request_task_service(
        "GET",
        f"/getalltasks/{page}/{size}",
        _require_token(token, authorization),
    )


@router.post("/createtask")
async def create_task(
    task: dict,
    token: str = Header(None),
    authorization: str = Header(None),
):
    return await _request_task_service(
        "POST",
        "/createtask",
        _require_token(token, authorization),
        json=task,
    )


@router.get("/gettask/{task_id}")
async def get_task(
    task_id: str,
    token: str = Header(None),
    authorization: str = Header(None),
):
    return await _request_task_service(
        "GET",
        f"/gettask/{task_id}",
        _require_token(token, authorization),
    )


@router.put("/updatetask/{task_id}")
async def update_task(
    task_id: str,
    task: dict,
    token: str = Header(None),
    authorization: str = Header(None),
):
    return await _request_task_service(
        "PUT",
        f"/updatetask/{task_id}",
        _require_token(token, authorization),
        json=task,
    )


@router.delete("/deletetask/{task_id}")
async def delete_task(
    task_id: str,
    token: str = Header(None),
    authorization: str = Header(None),
):
    return await _request_task_service(
        "DELETE",
        f"/deletetask/{task_id}",
        _require_token(token, authorization),
    )


@router.get("/vectorsearch/{query}")
async def vector_search(
    query: str,
    token: str = Header(None),
    authorization: str = Header(None),
):
    return await _request_task_service(
        "GET",
        f"/vectorsearch/{query}",
        _require_token(token, authorization),
    )
