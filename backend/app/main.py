
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Import database and models
from database import Base, engine
from models import User, Event, Booking

# Import API routers
from app.routers import (
    auth,
    events,
    bookings,
    admin,
    admin_analytics,
)

app = FastAPI(
    title="EventSphere API",
    description="Event Ticket Booking System API",
    version="1.0.0",
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Root endpoint
@app.get("/")
def root():
    return {
        "message": "Welcome to EventSphere API",
        "status": "running",
    }


# Health check
@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "EventSphere API",
    }


# Register API routers
app.include_router(auth.router)
app.include_router(events.router)
app.include_router(bookings.router)
app.include_router(admin.router)
app.include_router(admin_analytics.router)


# Startup event
@app.on_event("startup")
def startup_event():
    print("EventSphere API started successfully")
