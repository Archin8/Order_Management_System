"""
Product SQLAlchemy model.
"""
from sqlalchemy import Column, Integer, String, Float, CheckConstraint
from app.database import Base


class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    sku = Column(String(100), unique=True, nullable=False, index=True)
    price = Column(Float, nullable=False)
    quantity_in_stock = Column(Integer, nullable=False, default=0)
    description = Column(String(500), nullable=True)

    __table_args__ = (
        CheckConstraint("price >= 0", name="check_price_non_negative"),
        CheckConstraint("quantity_in_stock >= 0", name="check_quantity_non_negative"),
    )
