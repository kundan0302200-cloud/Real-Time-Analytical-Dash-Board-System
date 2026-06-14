from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from controllers.authenticationController import router as AuthenticationRouter
from controllers.featureController import router as FeatureRouter
from controllers.taskController import router as TaskRouter

app = FastAPI(
    title="Real-Time Analytics Dashboard Gateway",
    version="1.0.0"
)

origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:5173",
    "http://127.0.0.1:5173"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(
    AuthenticationRouter,
    prefix="/auth",
    tags=["Authentication"]
)

app.include_router(
    FeatureRouter,
    prefix="/features",
    tags=["Features"]
)

app.include_router(
    TaskRouter,
    prefix="/tasks",
    tags=["Tasks"]
)

@app.get("/")
async def root():

    return {
        "message":
        "Real-Time Analytics Dashboard Gateway Running Successfully"
    }


@app.get("/health")
async def health_check():

    return {
        "status": "UP",
        "gateway": "ACTIVE"
    }

