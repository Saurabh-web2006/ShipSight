from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base
from app.routers import (
    shipments,
    carriers,
    vehicles,
    drivers,
    warehouses,
    inventory,
    routes,
    returns,
    exceptions,
    notifications,
    simulator_router,
    ml_router,
    route_suggestions,
    carrier_comparison,
    fleet,
    analytics,
    command_center,
)

# Ensure database tables exist
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Smart Logistics Control Tower API",
    description="Full-stack AI-Powered Logistics Command Center API",
    version="1.0.0",
)

# Enable CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(shipments.router)
app.include_router(carriers.router)
app.include_router(vehicles.router)
app.include_router(drivers.router)
app.include_router(warehouses.router)
app.include_router(inventory.router)
app.include_router(routes.router)
app.include_router(returns.router)
app.include_router(exceptions.router)
app.include_router(notifications.router)
app.include_router(simulator_router.router)
app.include_router(ml_router.router)
app.include_router(route_suggestions.router)
app.include_router(carrier_comparison.router)
app.include_router(fleet.router)
app.include_router(analytics.router)
app.include_router(command_center.router)

@app.get("/")
def root():
    return {
        "system": "Smart Logistics Control Tower",
        "status": "Online",
        "version": "1.0.0",
        "docs_url": "/docs"
    }
