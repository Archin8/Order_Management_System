# Inventory & Order Management System

A production-ready **Inventory & Order Management REST API** built with:

| Layer | Technology |
|---|---|
| Backend | Python 3.11 + FastAPI |
| Database | PostgreSQL 16 |
| ORM | SQLAlchemy 2 |
| Validation | Pydantic v2 |
| Containerization | Docker + Docker Compose |

---

## Project Structure

```
assissment/
├── app/
│   ├── __init__.py
│   ├── main.py            # FastAPI app, router registration, DB init
│   ├── database.py        # SQLAlchemy engine & session
│   ├── models/
│   │   ├── __init__.py
│   │   ├── product.py     # Product ORM model
│   │   ├── customer.py    # Customer ORM model
│   │   └── order.py       # Order & OrderItem ORM models
│   ├── schemas/
│   │   ├── __init__.py
│   │   ├── product.py     # Product Pydantic schemas
│   │   ├── customer.py    # Customer Pydantic schemas
│   │   └── order.py       # Order Pydantic schemas
│   └── routers/
│       ├── __init__.py
│       ├── products.py    # /products endpoints
│       ├── customers.py   # /customers endpoints
│       └── orders.py      # /orders endpoints
├── .env                   # Environment variables
├── .gitignore
├── docker-compose.yml     # Service orchestration
├── Dockerfile             # API image definition
├── requirements.txt
└── README.md
```

---

## Quick Start (Docker — Recommended)

> **Prerequisites:** Docker Desktop must be running.

```bash
# 1. Clone / navigate to the project
cd assissment

# 2. Start all services (PostgreSQL + API)
docker-compose up --build

# 3. API is live at:
#    http://localhost:8000
#    http://localhost:8000/docs   ← Interactive Swagger UI
#    http://localhost:8000/redoc  ← ReDoc documentation
```

To stop:
```bash
docker-compose down
```

To stop and remove the database volume (full reset):
```bash
docker-compose down -v
```

---

## Local Development (Without Docker)

```bash
# 1. Create and activate a virtual environment
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # macOS/Linux

# 2. Install dependencies
pip install -r requirements.txt

# 3. Set DATABASE_URL to your local PostgreSQL instance in .env

# 4. Run the app
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

---

## API Endpoints

### Products `/products`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/products` | Create a new product |
| `GET` | `/products` | List all products |
| `GET` | `/products/{id}` | Get product by ID |
| `PUT` | `/products/{id}` | Update product details |
| `DELETE` | `/products/{id}` | Delete a product |

**Example — Create Product:**
```json
POST /products
{
  "name": "Wireless Mouse",
  "sku": "WM-001",
  "price": 29.99,
  "quantity_in_stock": 150,
  "description": "Ergonomic wireless mouse"
}
```

---

### Customers `/customers`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/customers` | Create a new customer |
| `GET` | `/customers` | List all customers |
| `GET` | `/customers/{id}` | Get customer by ID |
| `DELETE` | `/customers/{id}` | Delete a customer |

**Example — Create Customer:**
```json
POST /customers
{
  "full_name": "Jane Doe",
  "email": "jane.doe@example.com",
  "phone_number": "+1-555-0100"
}
```

---

### Orders `/orders`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/orders` | Place a new order |
| `GET` | `/orders` | List all orders |
| `GET` | `/orders/{id}` | Get order by ID |
| `DELETE` | `/orders/{id}` | Cancel/delete an order |

**Example — Place Order:**
```json
POST /orders
{
  "customer_id": 1,
  "items": [
    { "product_id": 1, "quantity": 2 },
    { "product_id": 3, "quantity": 1 }
  ]
}
```

---

## Business Rules Implemented

| Rule | How it's enforced |
|---|---|
| Product SKU must be unique | DB unique constraint + pre-check in router |
| Customer email must be unique | DB unique constraint + pre-check in router |
| Product quantity ≥ 0 | DB `CHECK` constraint + Pydantic `ge=0` |
| Cannot order more than stock | Checked with `SELECT FOR UPDATE` before deducting |
| Stock auto-deducted on order | Atomic deduction inside single transaction |
| Stock restored on order cancel | `DELETE /orders/{id}` restores each item's quantity |
| Total amount auto-calculated | Backend sums `quantity × unit_price` per item |
| Unit price snapshotted at order time | Stored in `order_items.unit_price` |

---

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `POSTGRES_USER` | `postgres` | PostgreSQL username |
| `POSTGRES_PASSWORD` | `postgres` | PostgreSQL password |
| `POSTGRES_DB` | `inventory_db` | Database name |
| `DATABASE_URL` | *(set by compose)* | Full DB connection string |

---

## Interactive API Docs

Once running, open **http://localhost:8000/docs** in your browser for the full interactive Swagger UI where you can test every endpoint directly.
