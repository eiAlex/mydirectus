from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, HTTPException, Depends
from jose import jwt
import bcrypt
from pydantic import BaseModel, EmailStr
from sqlalchemy import select, MetaData
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.database import get_db, engine

router = APIRouter(prefix="/auth", tags=["Auth"])


def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode(), hashed.encode())


class LoginRequest(BaseModel):
    email: EmailStr
    password: str

    model_config = {"json_schema_extra": {"examples": [{"email": "admin@example.com", "password": "admin123"}]}}


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int


def create_access_token(data: dict, expires_delta: timedelta | None = None) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + (expires_delta or timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm="HS256")


@router.post("/login", response_model=TokenResponse, summary="Login com email e senha")
async def login(body: LoginRequest, db: AsyncSession = Depends(get_db)):
    """
    Autentica o usuário e retorna um access token JWT.

    O token deve ser enviado no header `Authorization: Bearer <token>`.
    """
    metadata = MetaData()
    async with engine.connect() as conn:
        await conn.run_sync(metadata.reflect)

    if "directus_users" not in metadata.tables:
        raise HTTPException(status_code=500, detail="Users table not initialized. Run POST /server/setup first.")

    users_table = metadata.tables["directus_users"]
    query = select(users_table).where(users_table.c.email == body.email)
    result = await db.execute(query)
    user = result.mappings().first()

    if not user or not verify_password(body.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    token = create_access_token({"sub": str(user["id"]), "email": user["email"]})

    return TokenResponse(
        access_token=token,
        expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
    )
