from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from sqlalchemy import text, MetaData, Table, Column, Integer, String, Float, Boolean, Text, DateTime

from app.core.database import engine
from app.core.introspection import get_collections, get_collection_schema

router = APIRouter(prefix="/collections", tags=["Collections"])

TYPE_MAP = {
    "string": String,
    "text": Text,
    "integer": Integer,
    "float": Float,
    "boolean": Boolean,
    "datetime": DateTime,
}


class FieldDefinition(BaseModel):
    name: str
    type: str = "string"
    nullable: bool = True

    model_config = {"json_schema_extra": {"examples": [{"name": "title", "type": "string", "nullable": False}]}}


class CreateCollectionRequest(BaseModel):
    collection: str
    fields: list[FieldDefinition] = []

    model_config = {
        "json_schema_extra": {
            "examples": [
                {
                    "collection": "articles",
                    "fields": [
                        {"name": "title", "type": "string", "nullable": False},
                        {"name": "content", "type": "text", "nullable": True},
                        {"name": "views", "type": "integer", "nullable": True},
                        {"name": "published", "type": "boolean", "nullable": True},
                    ],
                }
            ]
        }
    }


class AddFieldRequest(BaseModel):
    name: str
    type: str = "string"
    nullable: bool = True

    model_config = {"json_schema_extra": {"examples": [{"name": "description", "type": "text", "nullable": True}]}}


class CollectionInfo(BaseModel):
    collection: str
    fields_count: int


@router.get("", summary="Listar todas as collections")
async def list_collections():
    """Retorna todas as tabelas do banco (exceto internas prefixadas com `_`)."""
    collections = await get_collections()
    return {"data": collections}


@router.get("/{collection}", summary="Schema de uma collection")
async def get_collection(collection: str):
    """Retorna os campos, tipos e relações de uma collection específica."""
    try:
        schema = await get_collection_schema(collection)
    except Exception:
        raise HTTPException(status_code=404, detail=f"Collection '{collection}' not found")
    return {"data": schema}


@router.post("", status_code=201, summary="Criar nova collection")
async def create_collection(body: CreateCollectionRequest):
    """
    Cria uma nova tabela no banco de dados.

    Um campo `id` (auto-increment) é adicionado automaticamente como primary key.

    **Tipos disponíveis:** `string`, `text`, `integer`, `float`, `boolean`, `datetime`
    """
    existing = await get_collections()
    if any(c["collection"] == body.collection for c in existing):
        raise HTTPException(status_code=409, detail=f"Collection '{body.collection}' already exists")

    columns = [Column("id", Integer, primary_key=True, autoincrement=True)]

    for field in body.fields:
        if field.type not in TYPE_MAP:
            raise HTTPException(status_code=400, detail=f"Invalid type '{field.type}'. Use: {list(TYPE_MAP.keys())}")
        col_type = TYPE_MAP[field.type]
        columns.append(Column(field.name, col_type(), nullable=field.nullable))

    metadata = MetaData()
    Table(body.collection, metadata, *columns)

    async with engine.begin() as conn:
        await conn.run_sync(metadata.create_all)

    return {"data": {"collection": body.collection, "fields_count": len(columns)}}


@router.post("/{collection}/fields", status_code=201, summary="Adicionar campo a uma collection")
async def add_field(collection: str, body: AddFieldRequest):
    """Adiciona uma nova coluna a uma collection existente."""
    if body.type not in TYPE_MAP:
        raise HTTPException(status_code=400, detail=f"Invalid type '{body.type}'. Use: {list(TYPE_MAP.keys())}")

    col_type_name = {
        "string": "VARCHAR(255)",
        "text": "TEXT",
        "integer": "INTEGER",
        "float": "FLOAT",
        "boolean": "BOOLEAN",
        "datetime": "DATETIME",
    }[body.type]

    null_clause = "" if body.nullable else " NOT NULL"

    async with engine.begin() as conn:
        await conn.execute(text(f'ALTER TABLE "{collection}" ADD COLUMN "{body.name}" {col_type_name}{null_clause}'))

    return {"data": {"collection": collection, "field": body.name, "type": body.type}}


@router.delete("/{collection}", summary="Deletar uma collection")
async def delete_collection(collection: str):
    """Remove completamente uma tabela do banco de dados. Ação irreversível."""
    async with engine.begin() as conn:
        await conn.execute(text(f'DROP TABLE IF EXISTS "{collection}"'))
    return {"data": {"deleted": True, "collection": collection}}
