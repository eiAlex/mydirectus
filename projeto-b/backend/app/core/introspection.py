from sqlalchemy import inspect, text
from sqlalchemy.ext.asyncio import AsyncConnection

from app.core.database import engine


async def get_collections() -> list[dict]:
    async with engine.connect() as conn:
        tables = await conn.run_sync(_get_tables)
    return tables


async def get_collection_schema(collection: str) -> dict:
    async with engine.connect() as conn:
        schema = await conn.run_sync(_get_schema, collection)
    return schema


def _get_tables(conn) -> list[dict]:
    inspector = inspect(conn)
    tables = []
    for table_name in inspector.get_table_names():
        if table_name.startswith("_"):
            continue
        columns = inspector.get_columns(table_name)
        tables.append({
            "collection": table_name,
            "fields_count": len(columns),
        })
    return tables


def _get_schema(conn, table_name: str) -> dict:
    inspector = inspect(conn)
    columns = inspector.get_columns(table_name)
    pk = inspector.get_pk_constraint(table_name)
    fks = inspector.get_foreign_keys(table_name)

    fields = []
    for col in columns:
        fields.append({
            "name": col["name"],
            "type": str(col["type"]),
            "nullable": col.get("nullable", True),
            "default": str(col.get("default")) if col.get("default") else None,
            "primary_key": col["name"] in (pk.get("constrained_columns") or []),
        })

    relations = []
    for fk in fks:
        relations.append({
            "field": fk["constrained_columns"][0] if fk["constrained_columns"] else None,
            "related_collection": fk["referred_table"],
            "related_field": fk["referred_columns"][0] if fk["referred_columns"] else None,
        })

    return {
        "collection": table_name,
        "fields": fields,
        "relations": relations,
    }
