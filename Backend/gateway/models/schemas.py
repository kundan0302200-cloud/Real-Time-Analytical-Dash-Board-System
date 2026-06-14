from pydantic import BaseModel, EmailStr
from typing import Optional


# ==========================================
# AUTHENTICATION SCHEMAS
# ==========================================

class SignupSchema(BaseModel):
    fullname: str
    phone: str
    email: EmailStr
    password: str
    role: int


class SigninSchema(BaseModel):
    email: EmailStr
    password: str


# ==========================================
# ANALYTICS SCHEMAS
# ==========================================

class MetricsSchema(BaseModel):
    cpu_usage: float
    memory_usage: float
    active_users: int
    request_count: int
    error_count: int


# ==========================================
# SEMANTIC SEARCH SCHEMA
# ==========================================

class SemanticSearchSchema(BaseModel):
    query: str


# ==========================================
# ALERT SCHEMA
# ==========================================

class AlertSchema(BaseModel):
    title: str
    severity: str
    message: str


# ==========================================
# SYSTEM LOG SCHEMA
# ==========================================

class SystemLogSchema(BaseModel):
    service_name: str
    log_level: str
    message: str


# ==========================================
# DASHBOARD FILTER SCHEMA
# ==========================================

class DashboardFilterSchema(BaseModel):
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    severity: Optional[str] = None


class UsersSchema(BaseModel):
    fullname: str
    phone: str
    email: str
    password: Optional[str] = ""
    role: int
    status: Optional[int] = None
