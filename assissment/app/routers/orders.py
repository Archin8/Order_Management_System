"""
Order management router.
Business rules enforced:
  - Customer must exist.
  - All products must exist.
  - Sufficient stock must be available for each item.
  - On successful order creation, stock is reduced atomically.
  - Total amount is calculated by the backend (quantity * unit_price per item).
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload
from typing import List

from app.database import get_db
from app.models.order import Order, OrderItem
from app.models.customer import Customer
from app.models.product import Product
from app.schemas.order import OrderCreate, OrderResponse

router = APIRouter(prefix="/orders", tags=["Orders"])


@router.post("/", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
def create_order(payload: OrderCreate, db: Session = Depends(get_db)):
    """
    Create a new order.
    - Verifies customer exists.
    - Verifies each product exists and has sufficient stock.
    - Deducts stock atomically.
    - Calculates total amount automatically.
    """
    # 1. Verify customer exists
    customer = db.query(Customer).filter(Customer.id == payload.customer_id).first()
    if not customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Customer with ID {payload.customer_id} not found."
        )

    # 2. Validate all products and stock in one pass
    order_items_data = []
    total_amount = 0.0

    for item in payload.items:
        product = db.query(Product).filter(Product.id == item.product_id).with_for_update().first()

        if not product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Product with ID {item.product_id} not found."
            )

        if product.quantity_in_stock < item.quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    f"Insufficient stock for product '{product.name}' (SKU: {product.sku}). "
                    f"Requested: {item.quantity}, Available: {product.quantity_in_stock}."
                )
            )

        line_total = product.price * item.quantity
        total_amount += line_total
        order_items_data.append({
            "product": product,
            "quantity": item.quantity,
            "unit_price": product.price,
        })

    # 3. Create order
    order = Order(customer_id=payload.customer_id, total_amount=round(total_amount, 2))
    db.add(order)
    db.flush()  # Get the order ID without committing

    # 4. Create order items and deduct stock
    for entry in order_items_data:
        order_item = OrderItem(
            order_id=order.id,
            product_id=entry["product"].id,
            quantity=entry["quantity"],
            unit_price=entry["unit_price"],
        )
        db.add(order_item)
        # Deduct stock
        entry["product"].quantity_in_stock -= entry["quantity"]

    db.commit()
    db.refresh(order)

    # Reload with items eager-loaded for response
    order = (
        db.query(Order)
        .options(joinedload(Order.items))
        .filter(Order.id == order.id)
        .first()
    )
    return order


@router.get("/", response_model=List[OrderResponse])
def get_all_orders(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Retrieve all orders with their items."""
    if limit > 1000:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Limit cannot exceed 1000.")
    orders = (
        db.query(Order)
        .options(joinedload(Order.items))
        .offset(skip)
        .limit(limit)
        .all()
    )
    return orders


@router.get("/{order_id}", response_model=OrderResponse)
def get_order(order_id: int, db: Session = Depends(get_db)):
    """Retrieve a specific order with its items by ID."""
    order = (
        db.query(Order)
        .options(joinedload(Order.items))
        .filter(Order.id == order_id)
        .first()
    )
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Order with ID {order_id} not found."
        )
    return order


@router.delete("/{order_id}", status_code=status.HTTP_204_NO_CONTENT)
def cancel_order(order_id: int, db: Session = Depends(get_db)):
    """
    Cancel/delete an order.
    Restores the deducted stock for each order item.
    """
    order = (
        db.query(Order)
        .options(joinedload(Order.items))
        .filter(Order.id == order_id)
        .first()
    )
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Order with ID {order_id} not found."
        )

    # Restore stock
    for item in order.items:
        product = db.query(Product).filter(Product.id == item.product_id).with_for_update().first()
        if product:
            product.quantity_in_stock += item.quantity

    db.delete(order)
    db.commit()
