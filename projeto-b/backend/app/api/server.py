from fastapi import APIRouter, HTTPException
import bcrypt
from pydantic import BaseModel, EmailStr
from sqlalchemy import MetaData, Table, Column, Integer, String, DateTime, Boolean
from datetime import datetime, timezone

from app.core.database import engine

router = APIRouter(prefix="/server", tags=["Server"])


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


class SetupRequest(BaseModel):
    admin_email: EmailStr
    admin_password: str

    model_config = {"json_schema_extra": {"examples": [{"admin_email": "admin@example.com", "admin_password": "admin123"}]}}


class SetupResponse(BaseModel):
    message: str
    admin_email: str


class ServerInfoResponse(BaseModel):
    project_name: str
    version: str


@router.get("/info", response_model=dict, summary="Informações do servidor")
async def server_info():
    """Retorna informações básicas do servidor."""
    return {
        "data": {
            "project_name": "Projeto-B",
            "version": "0.1.0",
        }
    }


@router.post("/setup", status_code=201, summary="Setup inicial do sistema")
async def setup(body: SetupRequest):
    """
    Cria a tabela de usuários e o primeiro admin.

    Deve ser chamado apenas uma vez na primeira execução.
    """
    metadata = MetaData()

    users_table = Table(
        "directus_users",
        metadata,
        Column("id", Integer, primary_key=True, autoincrement=True),
        Column("email", String(255), unique=True, nullable=False),
        Column("password", String(255), nullable=False),
        Column("first_name", String(255)),
        Column("last_name", String(255)),
        Column("role", String(50), default="admin"),
        Column("is_active", Boolean, default=True),
        Column("created_at", DateTime, default=datetime.now(timezone.utc)),
    )

    async with engine.begin() as conn:
        await conn.run_sync(metadata.create_all)

    hashed = hash_password(body.admin_password)

    try:
        async with engine.begin() as conn:
            await conn.execute(
                users_table.insert().values(
                    email=body.admin_email,
                    password=hashed,
                    first_name="Admin",
                    last_name="User",
                    role="admin",
                    is_active=True,
                    created_at=datetime.now(timezone.utc),
                )
            )
    except Exception:
        raise HTTPException(status_code=409, detail="Setup já foi executado (admin já existe)")

    return {"data": {"message": "Setup complete", "admin_email": body.admin_email}}
