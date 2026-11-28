from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from database import get_connection

app = FastAPI(title="LogiTrack API")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Home
@app.get("/")
def home():
    return {"message": "LogiTrack API is running"}


# Get all customers
@app.get("/customers")
def get_customers():
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("SELECT * FROM customers")
    customers = cursor.fetchall()

    cursor.close()
    conn.close()

    return customers


# Get all shipments
@app.get("/shipments")
def get_shipments():
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("SELECT * FROM shipments")
    shipments = cursor.fetchall()

    cursor.close()
    conn.close()

    return shipments


# Get shipment by ID (tracking)
@app.get("/track/{shipment_id}")
def track_shipment(shipment_id: int):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute(
        "SELECT * FROM shipments WHERE shipment_id = %s",
        (shipment_id,)
    )

    shipment = cursor.fetchone()

    cursor.close()
    conn.close()

    if not shipment:
        raise HTTPException(status_code=404, detail="Shipment not found")

    return shipment


# Create shipment
@app.post("/shipments")
def create_shipment(shipment: dict):
    conn = get_connection()
    cursor = conn.cursor()

    query = """
        INSERT INTO shipments
        (customer_id, origin, destination, shipment_date, status, shipping_cost)
        VALUES (%s, %s, %s, %s, %s, %s)
    """

    values = (
        shipment["customer_id"],
        shipment["origin"],
        shipment["destination"],
        shipment["shipment_date"],
        shipment["status"],
        shipment["shipping_cost"],
    )

    cursor.execute(query, values)
    conn.commit()

    shipment_id = cursor.lastrowid

    cursor.close()
    conn.close()

    return {
        "message": "Shipment created successfully",
        "shipment_id": shipment_id
    }