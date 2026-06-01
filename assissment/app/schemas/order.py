"""
Pydantic schemas for Order request/response validation.
"""
from pydantic import BaseModel, Field, model_validator
from typing import List, Optional
from datetime import datetime


class OrderItemCreate(BaseModel):
    product_id: int = Field(..., gt=0, description="ID of the product to order")
    quantity: int = Field(..., gt=0, description="Quantity to order (must be > 0)")


class OrderCreate(BaseModel):
    customer_id: int = Field(..., gt=0, description="ID of the customer placing the order")
    items: List[OrderItemCreate] = Field(..., min_length=1, description="List of order items (at least 1)")

    @model_validator(mode="after")
    def items_must_have_no_duplicate_products(self) -> "OrderCreate":
        product_ids = [item.product_id for item in self.items]
        if len(product_ids) != len(set(product_ids)):
            raise ValueError("Duplicate product IDs in order items. Combine quantities instead.")
        return self


class OrderItemResponse(BaseModel):
    id: int
    product_id: int
    quantity: int
    unit_price: float

    model_config = {"from_attributes": True}


class OrderResponse(BaseModel):
    id: int
    customer_id: int
    total_amount: float
    created_at: Optional[datetime]
    items: List[OrderItemResponse]

    model_config = {"from_attributes": True}
