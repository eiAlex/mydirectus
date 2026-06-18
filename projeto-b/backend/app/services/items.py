from datetime import datetime
from sqlalchemy import Table, MetaData, select, insert, update, delete
from sqlalchemy.types import DateTime
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import engine


def _coerce_values(table: Table, data: dict) -> dict:
    coerced = {}
    for key, value in data.items():
        if key in table.c and isinstance(table.c[key].type, DateTime) and isinstance(value, str):
            coerced[key] = datetime.fromisoformat(value)
        else:
            coerced[key] = value
    return coerced


async def _get_table(collection: str) -> Table:
    metadata = MetaData()
    async with engine.connect() as conn:
        await conn.run_sync(metadata.reflect)
    if collection not in metadata.tables:
        raise ValueError(f"Collection '{collection}' not found")
    return metadata.tables[collection]


async def _get_metadata() -> MetaData:
    metadata = MetaData()
    async with engine.connect() as conn:
        await conn.run_sync(metadata.reflect)
    return metadata


async def read_items(
    db: AsyncSession,
    collection: str,
    fields: list[str] | None = None,
    filter_params: dict | None = None,
    sort: str | None = None,
    limit: int = 100,
    offset: int = 0,
    deep: bool = False,
) -> list[dict]:
    table = await _get_table(collection)

    if fields:
        columns = [table.c[f] for f in fields if f in table.c]
        if not columns:
            columns = [table]
        query = select(*columns)
    else:
        query = select(table)

    if filter_params:
        for key, value in filter_params.items():
            if key in table.c:
                query = query.where(table.c[key] == value)

    if sort:
        desc = sort.startswith("-")
        col_name = sort.lstrip("-")
        if col_name in table.c:
            col = table.c[col_name]
            query = query.order_by(col.desc() if desc else col.asc())

    query = query.limit(limit).offset(offset)

    result = await db.execute(query)
    rows = [dict(row) for row in result.mappings().all()]

    if deep and rows:
        rows = await _resolve_relations(db, collection, rows)

    return rows


async def read_item(db: AsyncSession, collection: str, pk_value, deep: bool = False) -> dict | None:
    table = await _get_table(collection)
    pk_col = _get_pk_column(table)
    query = select(table).where(pk_col == pk_value)
    result = await db.execute(query)
    row = result.mappings().first()
    if not row:
        return None

    item = dict(row)

    if deep:
        items = await _resolve_relations(db, collection, [item])
        item = items[0]

    return item


async def create_item(db: AsyncSession, collection: str, data: dict) -> dict:
    table = await _get_table(collection)
    data = _coerce_values(table, data)
    stmt = insert(table).values(**data)
    result = await db.execute(stmt)
    await db.commit()

    pk_col = _get_pk_column(table)
    inserted_pk = result.inserted_primary_key[0]
    return await read_item(db, collection, inserted_pk)


async def update_item(db: AsyncSession, collection: str, pk_value, data: dict) -> dict | None:
    table = await _get_table(collection)
    data = _coerce_values(table, data)
    pk_col = _get_pk_column(table)
    stmt = update(table).where(pk_col == pk_value).values(**data)
    await db.execute(stmt)
    await db.commit()
    return await read_item(db, collection, pk_value)


async def delete_item(db: AsyncSession, collection: str, pk_value) -> bool:
    table = await _get_table(collection)
    pk_col = _get_pk_column(table)
    stmt = delete(table).where(pk_col == pk_value)
    result = await db.execute(stmt)
    await db.commit()
    return result.rowcount > 0


async def _resolve_relations(db: AsyncSession, collection: str, rows: list[dict]) -> list[dict]:
    metadata = await _get_metadata()
    table = metadata.tables.get(collection)
    if table is None:
        return rows

    fks = list(table.foreign_keys)
    m2o_map = {}
    for fk in fks:
        local_col = fk.parent.name
        related_table = fk.column.table.name
        m2o_map[local_col] = related_table

    incoming = []
    for tname, t in metadata.tables.items():
        if tname == collection:
            continue
        for fk in t.foreign_keys:
            if fk.column.table.name == collection:
                incoming.append({
                    "table": tname,
                    "field": fk.parent.name,
                    "related_field": fk.column.name,
                })

    for row in rows:
        for local_col, related_table in m2o_map.items():
            fk_value = row.get(local_col)
            if fk_value is not None and related_table in metadata.tables:
                rel_table = metadata.tables[related_table]
                rel_pk = _get_pk_column(rel_table)
                q = select(rel_table).where(rel_pk == fk_value)
                result = await db.execute(q)
                related_row = result.mappings().first()
                row[f"{local_col}_related"] = dict(related_row) if related_row else None

        pk_col = _get_pk_column(table)
        pk_value = row.get(pk_col.name)

        for rel in incoming:
            rel_table = metadata.tables[rel["table"]]
            q = select(rel_table).where(rel_table.c[rel["field"]] == pk_value)
            result = await db.execute(q)
            related_rows = [dict(r) for r in result.mappings().all()]
            row[rel["table"]] = related_rows

    return rows


def _get_pk_column(table: Table):
    pk_columns = list(table.primary_key.columns)
    if not pk_columns:
        raise ValueError(f"Table '{table.name}' has no primary key")
    return pk_columns[0]
