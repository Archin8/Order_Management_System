"""
Pydantic schemas for Customer request/response validation.
"""
from pydantic import BaseModel, Field, EmailStr
from typing import Optional


class CustomerCreate(BaseModel):
    full_name: str = Field(..., min_length=1, max_length=255, description="Customer's full name")
    email: EmailStr = Field(..., description="Customer's unique email address")
    phone_number: Optional[str] = Field(None, max_length=20, description="Contact phone number")


class CustomerResponse(BaseModel):
    id: int
    full_name: str
    email: str
    phone_number: Optional[str]

    model_config = {"from_attributes": True}
