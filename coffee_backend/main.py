import sqlite3
import json
import hashlib
from datetime import datetime
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Dict

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DB_NAME = "coffee_orders.db"

def init_db():
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS menu (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            price REAL NOT NULL,
            category TEXT NOT NULL,
            desc TEXT NOT NULL
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            customer_name TEXT NOT NULL,
            table_no TEXT NOT NULL,
            items TEXT NOT NULL,
            total_items INTEGER NOT NULL,
            total_price REAL NOT NULL,
            discount_applied REAL NOT NULL,
            loyalty_points INTEGER NOT NULL,
            status TEXT NOT NULL,
            created_at TEXT NOT NULL
        )
    """)

    cursor.execute("SELECT COUNT(*) FROM menu")
    if cursor.fetchone()[0] == 0:
        default_items = [
            ("Espresso", 120, "Hot", "Rich and bold single shot of pure coffee."),
            ("Cappuccino", 180, "Hot", "Espresso topped with steamed milk and thick foam."),
            ("Caffe Latte", 200, "Hot", "Smooth espresso blended with creamy steamed milk."),
            ("Cold Coffee", 160, "Cold", "Chilled blended coffee with ice cream and chocolate."),
            ("Iced Americano", 150, "Cold", "Chilled espresso poured over cold water and ice."),
            ("Chocolate Brownie", 140, "Snacks", "Warm fudgy walnut brownie served fresh."),
        ]
        cursor.executemany(
            "INSERT INTO menu (name, price, category, desc) VALUES (?, ?, ?, ?)",
            default_items
        )

    conn.commit()
    conn.close()

init_db()

class LoginRequest(BaseModel):
    username: str
    password: str

class NewMenuItem(BaseModel):
    name: str
    price: float
    category: str
    desc: str

class OrderRequest(BaseModel):
    customer_name: str
    table_no: str
    items: Dict[str, int]
    total_items: int
    total_price: float
    promo_code: str = ""

class StatusUpdate(BaseModel):
    status: str

@app.post("/admin/login")
def admin_login(creds: LoginRequest):
    if creds.username == "admin" and creds.password == "coffee123":
        token = hashlib.sha256(f"{creds.username}-secret-key".encode()).hexdigest()
        return {"status": "success", "token": token}
    raise HTTPException(status_code=401, detail="Invalid Admin Credentials")

@app.get("/menu")
def get_menu():
    conn = sqlite3.connect(DB_NAME)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM menu")
    rows = cursor.fetchall()
    conn.close()
    return [
        {
            "id": str(r["id"]),
            "name": r["name"],
            "price": r["price"],
            "category": r["category"],
            "desc": r["desc"]
        }
        for r in rows
    ]

@app.post("/add-menu")
def add_menu_item(item: NewMenuItem):
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO menu (name, price, category, desc) VALUES (?, ?, ?, ?)",
        (item.name, item.price, item.category, item.desc)
    )
    conn.commit()
    conn.close()
    return {"status": "success", "message": f"'{item.name}' added to menu!"}

@app.delete("/menu/{item_id}")
def delete_menu_item(item_id: int):
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()
    cursor.execute("DELETE FROM menu WHERE id = ?", (item_id,))
    conn.commit()
    conn.close()
    return {"status": "success", "message": f"Item #{item_id} deleted!"}

# AI Barista Mood Recommendation Endpoint
@app.get("/ai-suggest")
def ai_barista_suggest(mood: str):
    suggestions = {
        "tired": {
            "coffee": "Espresso",
            "reason": "High caffeine concentration gives an instant energy boost!"
        },
        "hot": {
            "coffee": "Cold Coffee",
            "reason": "Chilled creamy blend with ice cream cools you down instantly."
        },
        "sweet": {
            "coffee": "Chocolate Brownie",
            "reason": "Warm fudgy walnut brownie satisfies your sweet cravings."
        },
        "relaxed": {
            "coffee": "Caffe Latte",
            "reason": "Smooth steamed milk and mild espresso for a calm, cozy vibe."
        }
    }
    pick = suggestions.get(mood.lower(), {
        "coffee": "Cappuccino",
        "reason": "Our all-time classic balanced espresso and thick milk foam!"
    })
    return pick

@app.post("/place-order")
def place_order(order: OrderRequest):
    now = datetime.now().strftime("%d %b %Y, %I:%M %p")
    items_json = json.dumps(order.items)

    # Apply Promo Code Discount
    code = order.promo_code.strip().upper()
    discount = 0.0
    if code == "COFFEE20":
        discount = round(order.total_price * 0.20, 2)
    elif code == "FIRST50" and order.total_price >= 150:
        discount = 50.0

    final_price = max(0.0, order.total_price - discount)
    earned_points = int(final_price // 10)  # 1 Loyalty point per ₹10 spent

    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()
    cursor.execute(
        """INSERT INTO orders
           (customer_name, table_no, items, total_items, total_price, discount_applied, loyalty_points, status, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        (order.customer_name, order.table_no, items_json, order.total_items, final_price, discount, earned_points, "Preparing", now)
    )
    order_id = cursor.lastrowid
    conn.commit()
    conn.close()

    return {
        "status": "success",
        "order_id": order_id,
        "message": f"Order #{order_id} confirmed! Earned +{earned_points} Loyalty Points 🌟",
        "total_paid": final_price,
        "discount": discount,
        "points": earned_points
    }

@app.get("/orders")
def get_orders():
    conn = sqlite3.connect(DB_NAME)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM orders ORDER BY id DESC")
    rows = cursor.fetchall()
    conn.close()

    return [
        {
            "id": r["id"],
            "customer_name": r["customer_name"],
            "table_no": r["table_no"],
            "items": json.loads(r["items"]),
            "total_items": r["total_items"],
            "total_price": r["total_price"],
            "discount_applied": r["discount_applied"],
            "loyalty_points": r["loyalty_points"],
            "status": r["status"],
            "created_at": r["created_at"]
        }
        for r in rows
    ]

@app.patch("/orders/{order_id}/status")
def update_order_status(order_id: int, update: StatusUpdate):
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()
    cursor.execute("UPDATE orders SET status = ? WHERE id = ?", (update.status, order_id))
    conn.commit()
    conn.close()
    return {"status": "success", "message": f"Order #{order_id} marked as {update.status}!"}

@app.get("/analytics")
def get_analytics():
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()
    cursor.execute("SELECT COUNT(*), COALESCE(SUM(total_price), 0) FROM orders")
    total_orders, total_revenue = cursor.fetchone()
    conn.close()
    return {
        "total_orders": total_orders,
        "total_revenue": total_revenue
    }
