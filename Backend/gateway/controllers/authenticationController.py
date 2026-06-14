from fastapi import APIRouter, HTTPException, Header
import httpx

from models.schemas import SignupSchema, SigninSchema, UsersSchema

router = APIRouter()



SPRING_URL = "http://localhost:8002/auth"


def _token_from_headers(
        token: str | None,
        authorization: str | None
) -> str | None:

    if token:
        return token

    if authorization and authorization.lower().startswith("bearer "):
        return authorization[7:]

    return authorization


async def _request_auth_service(
        method: str,
        path: str,
        **kwargs
):

    try:

        async with httpx.AsyncClient(timeout=10.0) as client:

            response = await client.request(
                method,
                f"{SPRING_URL}{path}",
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
            detail=f"Auth service is not reachable at {SPRING_URL}: {str(e)}"
        )


# ==========================================
# SIGNUP API
# ==========================================

@router.post("/signup")
async def signup(user: SignupSchema):

    return await _request_auth_service(
        "POST",
        "/signup",
        json=user.model_dump()
    )


# ==========================================
# SIGNIN API
# ==========================================

@router.post("/signin")
async def signin(user: SigninSchema):

    return await _request_auth_service(
        "POST",
        "/signin",
        json=user.model_dump()
    )


# ==========================================
# USER INFO API
# ==========================================

@router.get("/uinfo")
async def uinfo(
        token: str = Header(None),
        authorization: str = Header(None)
):

    token = _token_from_headers(token, authorization)

    if not token:

        raise HTTPException(
            status_code=401,
            detail="JWT Token Missing"
        )

    return await _request_auth_service(
        "GET",
        "/uinfo",
        headers={
            "Token": token
        }
    )


# ==========================================
# PROFILE API
# ==========================================

@router.get("/profile")
async def profile(
        token: str = Header(None),
        authorization: str = Header(None)
):

    token = _token_from_headers(token, authorization)

    if not token:

        raise HTTPException(
            status_code=401,
            detail="JWT Token Missing"
        )

    return await _request_auth_service(
        "GET",
        "/profile",
        headers={
            "Token": token
        }
    )


# ==========================================
# GET ALL USERS API
# ==========================================

@router.get("/getallusers/{page}/{size}")
async def get_all_users(
        page: int,
        size: int,
        token: str = Header(None),
        authorization: str = Header(None)
):

    token = _token_from_headers(token, authorization)

    if not token:

        raise HTTPException(
            status_code=401,
            detail="JWT Token Missing"
        )

    return await _request_auth_service(
        "GET",
        f"/getallusers/{page}/{size}",
        headers={
            "Token": token
        }
    )
@router.post("/saveuser")
async def saveuser(
        user: UsersSchema,
        token: str = Header(None),
        authorization: str = Header(None)
):

    token = _token_from_headers(token, authorization)

    if not token:

        raise HTTPException(
            status_code=401,
            detail="JWT Token Missing"
        )

    return await _request_auth_service(
        "POST",
        "/saveuser",
        json=user.model_dump(),
        headers={
            "Token": token
        }
    )
@router.delete("/deleteuser/{ID}")
async def deleteuser(
        ID: int,
        token: str = Header(None),
        authorization: str = Header(None)
):

    token = _token_from_headers(token, authorization)

    if not token:

        raise HTTPException(
            status_code=401,
            detail="JWT Token Missing"
        )

    return await _request_auth_service(
        "DELETE",
        f"/deleteuser/{ID}",
        headers={
            "Token": token
        }
    )

@router.get("/getuser/{ID}")
async def getuser(
        ID: int,
        token: str = Header(None),
        authorization: str = Header(None)
):

    token = _token_from_headers(token, authorization)

    if not token:

        raise HTTPException(
            status_code=401,
            detail="JWT Token Missing"
        )

    return await _request_auth_service(
        "GET",
        f"/getuser/{ID}",
        headers={
            "Token": token
        }
    )

@router.put("/updateuser/{ID}")
async def updateuser(
        ID: int,
        user: UsersSchema,
        token: str = Header(None),
        authorization: str = Header(None)
):

    token = _token_from_headers(token, authorization)

    if not token:

        raise HTTPException(
            status_code=401,
            detail="JWT Token Missing"
        )

    payload = user.model_dump(exclude_none=True)

    return await _request_auth_service(
        "PUT",
        f"/updateuser/{ID}",
        json=payload,
        headers={
            "Token": token
        }
    )

    
