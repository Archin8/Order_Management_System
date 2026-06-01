"""
Seeding script to populate the database with demo/mock data.
"""
from app.database import SessionLocal
from app.models.customer import Customer
from app.models.product import Product
from app.models.order import Order, OrderItem

def seed_db(force=False):
    """Seeds the database with default products, customers, and orders.
    If force=True, existing tables are cleared first.
    """
    db = SessionLocal()
    try:
        if force:
            print("Force flag active. Clearing existing database tables...")
            # Delete in order of dependency to avoid foreign key violations
            db.query(OrderItem).delete()
            db.query(Order).delete()
            db.query(Product).delete()
            db.query(Customer).delete()
            db.commit()
        else:
            # Check if database is already seeded
            if db.query(Product).first() is not None or db.query(Customer).first() is not None:
                print("Database already contains data, skipping seed.")
                return

        print("Seeding database with demo data...")
        
        # 1. Create default customers
        customers = [
            Customer(full_name="Alice Johnson", email="alice.johnson@example.com", phone_number="+1-555-0101"),
            Customer(full_name="Bob Smith", email="bob.smith@example.com", phone_number="+1-555-0102"),
            Customer(full_name="Charlie Brown", email="charlie.brown@example.com", phone_number="+1-555-0103"),
            Customer(full_name="Diana Prince", email="diana.prince@example.com", phone_number="+1-555-0104")
        ]
        db.add_all(customers)
        db.commit()  # Commit to assign IDs to customers

        # 2. Create default products
        products = [
            Product(
                name="Premium Wireless Headphones", 
                sku="HP-WL-09", 
                price=149.99, 
                quantity_in_stock=24, 
                description="Active noise-cancelling over-ear headphones with 30-hour battery life."
            ),
            Product(
                name="Ergonomic Mechanical Keyboard", 
                sku="KB-ME-10", 
                price=89.99, 
                quantity_in_stock=14, 
                description="Tactile mechanical keyboard with RGB backlighting."
            ),
            Product(
                name="Ultra-thin Laptop Stand", 
                sku="ST-LP-02", 
                price=29.99, 
                quantity_in_stock=7, 
                description="Portable aluminum notebook stand with adjustable height (Low Stock)."
            ),
            Product(
                name="USB-C Multiport Adapter", 
                sku="AD-UC-05", 
                price=45.00, 
                quantity_in_stock=47, 
                description="8-in-1 USB-C hub with HDMI, USB 3.0, and card reader."
            ),
            Product(
                name="Out of Stock Power Bank", 
                sku="PB-OS-12", 
                price=39.99, 
                quantity_in_stock=0, 
                description="High-capacity 20,000mAh external battery pack (Out of Stock)."
            ),
            Product(
                name="4K Ultra HD Monitor", 
                sku="MN-4K-27", 
                price=349.99, 
                quantity_in_stock=5, 
                description="27-inch IPS display with HDR support (Low Stock)."
            )
        ]
        db.add_all(products)
        db.commit()  # Commit to assign IDs to products

        # 3. Create default orders and items
        # Order 1: Alice buys 1x Headphones and 1x Laptop Stand
        order1 = Order(customer_id=customers[0].id, total_amount=179.98)
        db.add(order1)
        db.flush()
        db.add_all([
            OrderItem(order_id=order1.id, product_id=products[0].id, quantity=1, unit_price=products[0].price),
            OrderItem(order_id=order1.id, product_id=products[2].id, quantity=1, unit_price=products[2].price)
        ])

        # Order 2: Bob buys 1x Keyboard and 2x USB-C Adapters
        order2 = Order(customer_id=customers[1].id, total_amount=179.99)
        db.add(order2)
        db.flush()
        db.add_all([
            OrderItem(order_id=order2.id, product_id=products[1].id, quantity=1, unit_price=products[1].price),
            OrderItem(order_id=order2.id, product_id=products[3].id, quantity=2, unit_price=products[3].price)
        ])

        # Order 3: Charlie buys 1x USB-C Adapter
        order3 = Order(customer_id=customers[2].id, total_amount=45.00)
        db.add(order3)
        db.flush()
        db.add(OrderItem(order_id=order3.id, product_id=products[3].id, quantity=1, unit_price=products[3].price))

        db.commit()
        print("Database successfully seeded with demo data!")
    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed_db()
