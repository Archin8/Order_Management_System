"""
Inventory & Order Management System — FastAPI Application Entry Point.
"""
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import engine, Base
from app.routers import products, customers, orders
from app.seed import seed_db

logger = logging.getLogger("uvicorn.error")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup: create tables, seed demo data, print service URLs."""
    # 1. Auto-create all tables
    Base.metadata.create_all(bind=engine)

    # 2. Seed demo data only if the database is empty
    seed_db()

    # 3. Print startup banner so anyone running docker compose up
    #    can immediately see which ports each service is on.
    banner = (
        "\n"
        "+------------------------------------------------------+\n"
        "|       Inventory & Order Management System            |\n"
        "+------------------------------------------------------+\n"
        "|  Frontend     ->  http://localhost:80                |\n"
        "|  API Backend  ->  http://localhost:8000              |\n"
        "|  Swagger Docs ->  http://localhost:8000/docs         |\n"
        "|  ReDoc        ->  http://localhost:8000/redoc        |\n"
        "+------------------------------------------------------+\n"
    )
    logger.info(banner)

    yield  # ← application runs here

    # Shutdown (nothing extra needed)


app = FastAPI(
    title="Inventory & Order Management System",
    description=(
        "A full-stack Inventory & Order Management API that supports "
        "Product management, Customer management, and Order processing "
        "with automatic stock tracking."
    ),
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# CORS — allow all origins for development; restrict in production
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(products.router)
app.include_router(customers.router)
app.include_router(orders.router)


@app.get("/", tags=["Health"])
def root():
    """Health check endpoint."""
    return {
        "status": "ok",
        "message": "Inventory & Order Management System is running.",
        "docs": "/docs",
    }


@app.get("/health", tags=["Health"])
def health_check():
    """Liveness probe for Docker / orchestrators."""
    return {"status": "healthy"}
