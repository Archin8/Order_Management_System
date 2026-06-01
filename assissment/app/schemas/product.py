"""
Pydantic schemas for Product request/response validation.
"""
from pydantic import BaseModel, Field, field_validator
from typing import Optional


class ProductCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=255, description="Product name")
    sku: str = Field(..., min_length=1, max_length=100, description="Unique SKU/code")
    price: float = Field(..., ge=0, description="Product price (must be >= 0)")
    quantity_in_stock: int = Field(default=0, ge=0, description="Stock quantity (must be >= 0)")
    description: Optional[str] = Field(None, max_length=500)

    @field_validator("sku")
    @classmethod
    def sku_must_not_be_blank(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("SKU cannot be blank")
        return v.strip().upper()

    @field_validator("name")
    @classmethod
    def name_must_not_be_blank(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("Name cannot be blank")
        return v.strip()


class ProductUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    sku: Optional[str] = Field(None, min_length=1, max_length=100)
    price: Optional[float] = Field(None, ge=0)
    quantity_in_stock: Optional[int] = Field(None, ge=0)
    description: Optional[str] = Field(None, max_length=500)

    @field_validator("sku")
    @classmethod
    def sku_upper(cls, v: Optional[str]) -> Optional[str]:
        if v is not None:
            return v.strip().upper()
        return v


class ProductResponse(BaseModel):
    id: int
    name: str
    sku: str
    price: float
    quantity_in_stock: int
    description: Optional[str]

    model_config = {"from_attributes": True}
