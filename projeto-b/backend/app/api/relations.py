from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from sqlalchemy import text, inspect

from app.core.database import engine
from app.core.introspection import get_collections

router = APIRouter(prefix="/relations", tags=["Relations"])


class M2ORelationRequest(BaseModel):
    """Many-to-One: adiciona uma FK na collection de origem apontando para o destino."""
    collection: str
    field: str
    related_collection: str

    model_config = {
        "json_schema_extra": {
            "examples": [{"collection": "articles", "field": "author_id", "related_collection": "authors"}]
        }
    }


class M2MRelationRequest(BaseModel):
    """Many-to-Many: cria uma junction table ligando as duas collections."""
    collection: str
    related_collection: str
    junction_collection: str | None = None

    model_config = {
        "json_schema_extra": {
            "examples": [
                {"collection": "articles", "related_collection": "tags", "junction_collection": "articles_tags"}
            ]
        }
    }


@router.get("", summary="Listar todas as relações")
async def list_relations():
    """Retorna todas as foreign keys do banco, agrupadas por collection."""
    async with engine.connect() as conn:
        relations = await conn.run_sync(_get_all_relations)
    return {"data": relations}


@router.get("/{collection}", summary="Relações de uma collection")
async def get_collection_relations(collection: str):
    """Retorna todas as relações (FK in e out) de uma collection específica."""
    async with engine.connect() as conn:
        relations = await conn.run_sync(_get_collection_relations, collection)
    return {"data": relations}


@router.post("/m2o", status_code=201, summary="Criar relação Many-to-One")
async def create_m2o(body: M2ORelationRequest):
    """
    Cria uma relação Many-to-One adicionando uma coluna de FK na collection de origem.

    Exemplo: `articles.author_id → authors.id`

    Isso permite que cada article tenha um author.
    """
    field_name = body.field.strip() if body.field else ""
    if not field_name:
        field_name = f"{body.related_collection}_id"

    existing = await get_collections()
    collection_names = [c["collection"] for c in existing]

    if body.collection not in collection_names:
        raise HTTPException(status_code=404, detail=f"Collection '{body.collection}' not found")
    if body.related_collection not in collection_names:
        raise HTTPException(status_code=404, detail=f"Collection '{body.related_collection}' not found")

    async with engine.connect() as conn:
        columns = await conn.run_sync(_get_column_names, body.collection)
        if field_name in columns:
            raise HTTPException(status_code=409, detail=f"Field '{field_name}' already exists in '{body.collection}'")

    async with engine.begin() as conn:
        await conn.execute(
            text(f'ALTER TABLE "{body.collection}" ADD COLUMN "{field_name}" INTEGER REFERENCES "{body.related_collection}"("id")')
        )

    return {
        "data": {
            "type": "m2o",
            "collection": body.collection,
            "field": field_name,
            "related_collection": body.related_collection,
            "related_field": "id",
        }
    }


@router.post("/o2m", status_code=201, summary="Criar relação One-to-Many")
async def create_o2m(body: M2ORelationRequest):
    """
    Cria uma relação One-to-Many. Na prática, é um M2O invertido:
    adiciona uma FK na collection relacionada apontando para a collection de origem.

    Exemplo: Se `authors` tem muitos `articles`, cria `articles.author_id → authors.id`
    """
    inverted = M2ORelationRequest(
        collection=body.related_collection,
        field=body.field,
        related_collection=body.collection,
    )

    existing = await get_collections()
    collection_names = [c["collection"] for c in existing]

    if inverted.collection not in collection_names:
        raise HTTPException(status_code=404, detail=f"Collection '{inverted.collection}' not found")
    if inverted.related_collection not in collection_names:
        raise HTTPException(status_code=404, detail=f"Collection '{inverted.related_collection}' not found")

    async with engine.connect() as conn:
        columns = await conn.run_sync(_get_column_names, inverted.collection)
        if inverted.field in columns:
            raise HTTPException(status_code=409, detail=f"Field '{inverted.field}' already exists in '{inverted.collection}'")

    async with engine.begin() as conn:
        await conn.execute(
            text(f'ALTER TABLE "{inverted.collection}" ADD COLUMN "{inverted.field}" INTEGER REFERENCES "{inverted.related_collection}"("id")')
        )

    return {
        "data": {
            "type": "o2m",
            "collection": body.collection,
            "field": body.field,
            "related_collection": body.related_collection,
        }
    }


@router.post("/m2m", status_code=201, summary="Criar relação Many-to-Many")
async def create_m2m(body: M2MRelationRequest):
    """
    Cria uma relação Many-to-Many com junction table.

    Exemplo: `articles ↔ tags` cria a tabela `articles_tags` com:
    - `id` (PK)
    - `articles_id` (FK → articles.id)
    - `tags_id` (FK → tags.id)
    """
    existing = await get_collections()
    collection_names = [c["collection"] for c in existing]

    if body.collection not in collection_names:
        raise HTTPException(status_code=404, detail=f"Collection '{body.collection}' not found")
    if body.related_collection not in collection_names:
        raise HTTPException(status_code=404, detail=f"Collection '{body.related_collection}' not found")

    junction_name = body.junction_collection or f"{body.collection}_{body.related_collection}"

    if junction_name in collection_names:
        raise HTTPException(status_code=409, detail=f"Junction table '{junction_name}' already exists")

    fk_col_a = f"{body.collection}_id"
    fk_col_b = f"{body.related_collection}_id"

    create_sql = text(f'''
        CREATE TABLE "{junction_name}" (
            "id" INTEGER PRIMARY KEY AUTOINCREMENT,
            "{fk_col_a}" INTEGER NOT NULL REFERENCES "{body.collection}"("id"),
            "{fk_col_b}" INTEGER NOT NULL REFERENCES "{body.related_collection}"("id")
        )
    ''')

    async with engine.begin() as conn:
        await conn.execute(create_sql)

    return {
        "data": {
            "type": "m2m",
            "collection": body.collection,
            "related_collection": body.related_collection,
            "junction_collection": junction_name,
            "junction_fields": {
                body.collection: fk_col_a,
                body.related_collection: fk_col_b,
            },
        }
    }


@router.delete("/{collection}/{field}", summary="Remover relação (drop FK column)")
async def delete_relation(collection: str, field: str):
    """Remove uma coluna de FK de uma collection. Em SQLite, recria a tabela sem a coluna."""
    async with engine.begin() as conn:
        await conn.execute(text(f'ALTER TABLE "{collection}" DROP COLUMN "{field}"'))
    return {"data": {"deleted": True, "collection": collection, "field": field}}


def _get_all_relations(conn) -> list[dict]:
    inspector = inspect(conn)
    relations = []
    for table_name in inspector.get_table_names():
        fks = inspector.get_foreign_keys(table_name)
        for fk in fks:
            relations.append({
                "collection": table_name,
                "field": fk["constrained_columns"][0] if fk["constrained_columns"] else None,
                "related_collection": fk["referred_table"],
                "related_field": fk["referred_columns"][0] if fk["referred_columns"] else None,
            })
    return relations


def _get_collection_relations(conn, collection: str) -> dict:
    inspector = inspect(conn)
    outgoing = []
    incoming = []

    for table_name in inspector.get_table_names():
        fks = inspector.get_foreign_keys(table_name)
        for fk in fks:
            rel = {
                "collection": table_name,
                "field": fk["constrained_columns"][0] if fk["constrained_columns"] else None,
                "related_collection": fk["referred_table"],
                "related_field": fk["referred_columns"][0] if fk["referred_columns"] else None,
            }
            if table_name == collection:
                outgoing.append(rel)
            elif fk["referred_table"] == collection:
                incoming.append(rel)

    return {"collection": collection, "outgoing": outgoing, "incoming": incoming}


def _get_column_names(conn, table_name: str) -> list[str]:
    inspector = inspect(conn)
    return [col["name"] for col in inspector.get_columns(table_name)]
