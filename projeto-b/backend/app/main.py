from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.api import items, collections, auth, server, relations

app = FastAPI(
    title=settings.PROJECT_NAME,
    version="0.1.0",
    description="""
## Projeto-B — Dynamic CMS API

API dinâmica que lê o schema do banco de dados e gera endpoints CRUD automaticamente.

### Funcionalidades
- **Collections** — Criar, listar e deletar tabelas dinamicamente
- **Items** — CRUD genérico para qualquer collection
- **Auth** — Autenticação via JWT
- **Introspection** — Leitura automática do schema do banco
""",
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_tags=[
        {"name": "Server", "description": "Setup inicial e informações do servidor"},
        {"name": "Auth", "description": "Autenticação e tokens JWT"},
        {"name": "Collections", "description": "Gerenciamento de tabelas/collections (schema)"},
        {"name": "Relations", "description": "Relações entre collections (M2O, O2M, M2M)"},
        {"name": "Items", "description": "CRUD dinâmico para qualquer collection"},
    ],
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(server.router)
app.include_router(auth.router)
app.include_router(collections.router)
app.include_router(relations.router)
app.include_router(items.router)


@app.get("/", tags=["Server"])
async def root():
    return {"message": "Projeto-B API", "version": "0.1.0", "docs": "/docs"}
