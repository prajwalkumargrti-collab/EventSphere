
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Import database models
from models import User, Event, Booking

# Import routers
from app.routers import auth
from app.routers import events
from app.routers import bookings
from app.routers import admin_analytics


app = FastAPI(
    title="EventSphere API",
    description="Event Ticket Booking System API",
    version="1.0.0"
)


# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Root endpoint
@app.get("/")
def home():
    return {
        "message": "Welcome to EventSphere API",
        "status": "Running"
    }


# Health check
@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }


# Register application routers
app.include_router(auth.router)
app.include_router(events.router)
app.include_router(bookings.router)
app.include_router(admin_analytics.router)


# Application startup
@app.on_event("startup")
def startup_event():
    print("EventSphere API started successfully!")
