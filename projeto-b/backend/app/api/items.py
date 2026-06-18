from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.services.items import read_items, read_item, create_item, update_item, delete_item

router = APIRouter(prefix="/items", tags=["Items"])


@router.get("/{collection}", summary="Listar items de uma collection")
async def list_items(
    collection: str,
    fields: str | None = Query(None, description="Campos para retornar (separados por vírgula). Ex: title,content"),
    sort: str | None = Query(None, description="Campo para ordenar. Prefixe com `-` para decrescente. Ex: -created_at"),
    limit: int = Query(100, ge=1, le=1000, description="Máximo de items por página"),
    offset: int = Query(0, ge=0, description="Pular N items (paginação)"),
    deep: bool = Query(False, description="Incluir dados relacionados (M2O resolvido, O2M como lista)"),
    request: Request = None,
    db: AsyncSession = Depends(get_db),
):
    """
    Retorna items de qualquer collection com suporte a filtros, ordenação e paginação.

    **Filtros:** Passe qualquer campo como query param. Ex: `?published=true&author=João`

    **Deep:** Use `?deep=true` para incluir dados das collections relacionadas.
    """
    field_list = [f.strip() for f in fields.split(",")] if fields else None

    filter_params = {}
    for key, value in request.query_params.items():
        if key not in ("fields", "sort", "limit", "offset", "deep"):
            filter_params[key] = value

    try:
        items = await read_items(db, collection, field_list, filter_params or None, sort, limit, offset, deep)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

    return {"data": items, "meta": {"total": len(items), "limit": limit, "offset": offset}}


@router.get("/{collection}/{pk}", summary="Buscar item por ID")
async def get_item(
    collection: str,
    pk: str,
    deep: bool = Query(False, description="Incluir dados relacionados"),
    db: AsyncSession = Depends(get_db),
):
    """Retorna um item específico pelo seu primary key. Use `?deep=true` para incluir relações."""
    try:
        item = await read_item(db, collection, pk, deep)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    return {"data": item}


@router.post("/{collection}", status_code=201, summary="Criar novo item")
async def create_new_item(collection: str, request: Request, db: AsyncSession = Depends(get_db)):
    """
    Cria um novo item na collection.

    Envie um JSON com os campos e valores. O campo `id` é gerado automaticamente.
    """
    body = await request.json()
    try:
        item = await create_item(db, collection, body)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

    return {"data": item}


@router.patch("/{collection}/{pk}", summary="Atualizar item")
async def update_existing_item(collection: str, pk: str, request: Request, db: AsyncSession = Depends(get_db)):
    """Atualiza parcialmente um item. Envie apenas os campos que deseja alterar."""
    body = await request.json()
    try:
        item = await update_item(db, collection, pk, body)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    return {"data": item}


@router.delete("/{collection}/{pk}", summary="Deletar item")
async def delete_existing_item(collection: str, pk: str, db: AsyncSession = Depends(get_db)):
    """Remove permanentemente um item da collection."""
    try:
        deleted = await delete_item(db, collection, pk)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

    if not deleted:
        raise HTTPException(status_code=404, detail="Item not found")
    return {"data": {"deleted": True}}
