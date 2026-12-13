# EventSphere – Event Ticket Booking System

## 1. Project Overview

EventSphere is a web-based Event Ticket Booking System that allows users to explore events, book tickets, manage reservations and cancel bookings. It also provides an Admin Dashboard for event management and platform analytics.

The application uses a React frontend, FastAPI backend and PostgreSQL database.

## 2. Key Features

### User Module
- User registration and login.
- Browse upcoming events.
- Search events.
- View event details and ticket prices.
- Book event tickets.
- View booking history.
- Cancel existing bookings.

### Admin Module
- Separate admin login.
- Admin dashboard.
- Create new events.
- Update event details.
- Delete events.
- Add additional seats.
- View platform analytics.

### Analytics Module
- Total events.
- Registered users.
- Total bookings.
- Confirmed bookings.
- Cancelled bookings.
- Total revenue from confirmed bookings.

### Booking Management
- Real-time seat availability updates.
- Automatic seat restoration after cancellation.
- Prevention of bookings when insufficient seats are available.

## 3. Technologies Used

| Component | Technology |
|---|---|
| Frontend | React.js |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Backend | Python FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Authentication | JWT |
| Password Security | Argon2 |
| API Documentation | Swagger UI |

## 4. System Architecture

The application follows a three-tier architecture:

1. Presentation Layer – React frontend.
2. Application Layer – FastAPI backend, authentication and business logic.
3. Data Layer – PostgreSQL database accessed through SQLAlchemy.

### Application Flow

User/Admin → React Frontend → FastAPI Backend → SQLAlchemy → PostgreSQL Database

The backend processes requests, validates data, applies business rules and returns responses to the frontend.

## 5. Database

The system uses PostgreSQL.

Main database entities:

- **User:** Stores user details, email, password hash and role.
- **Event:** Stores event code, name, venue, category, date, ticket price and available seats.
- **Booking:** Stores user ID, event ID, ticket quantity, total price, booking date and booking status.

## 6. Project Structure

```text
kata/
│
├── backend/
│   ├── app/
│   │   ├── core/
│   │   ├── routers/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── main.py
│   │
│   ├── models/
│   ├── tests/
│   ├── database.py
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── index.css
│   └── package.json
│
└── README.md
```

## 7. Installation and Execution

### Prerequisites
- Python
- Node.js and npm
- PostgreSQL

### Backend Setup

Open a terminal:

```powershell
cd E:\kata\backend
venv\Scripts\activate
```

Install dependencies if required:

```powershell
pip install -r requirements.txt
```

Configure the database connection and authentication secret in the backend `.env` file.

Start the backend:

```powershell
python -m uvicorn app.main:app --reload
```

Backend URL:

http://127.0.0.1:8000

Swagger API documentation:

http://127.0.0.1:8000/docs

### Frontend Setup

Open another terminal:

```powershell
cd E:\kata\frontend
npm install
npm run dev
```

Frontend URL:

http://localhost:5173

## 8. Main API Endpoints

### Authentication
- POST `/api/auth/register`
- POST `/api/auth/login`
- GET `/api/auth/me`

### Events
- GET `/api/events`
- GET `/api/events/search`
- POST `/api/events`
- PUT `/api/events/{event_id}`
- DELETE `/api/events/{event_id}`
- POST `/api/events/{event_id}/add-seats`

### Bookings
- POST `/api/events/{event_id}/book`
- GET `/api/bookings/me`
- POST `/api/bookings/{booking_id}/cancel`

### Admin Analytics
- GET `/api/admin/analytics/summary`

Admin-only endpoints require administrator authentication.

## 9. Testing and Validation

The following application workflows were manually tested:

- User registration and login.
- Separate admin login.
- Event creation and management.
- Event listing and search.
- Ticket booking.
- Booking history.
- Booking cancellation.
- Seat restoration after cancellation.
- Insufficient seat validation.
- Admin analytics display.

## 10. Future Enhancements

- Online payment gateway integration.
- QR-code-based ticket generation.
- Email booking confirmations.
- PDF ticket downloads.
- Event reviews and ratings.
- Advanced analytics and graphical reports.
- Automated booking notifications.

## 11. Conclusion

EventSphere provides an integrated platform for event discovery, ticket booking and reservation management. It combines secure authentication, event administration, booking validation and analytics in a single web application.

The project demonstrates full-stack web development using React, FastAPI and PostgreSQL.

## My AI Usage

### AI Tools Used
- ChatGPT (OpenAI)

### How AI Was Used
ChatGPT was used as a development assistant during the EventSphere project. It helped with:
- Planning the project structure and application architecture.
- Understanding and implementing FastAPI backend APIs.
- Developing React frontend components and pages.
- Debugging errors related to API integration, database operations, and frontend functionality.
- Reviewing code and suggesting improvements.
- Preparing project documentation and identifying test scenarios.

### Reflection
AI assistance helped speed up development and made it easier to understand unfamiliar concepts and resolve technical issues. However, AI-generated suggestions were not accepted blindly. I reviewed the code, made necessary changes, and tested the application to verify that the features worked as expected.

I remain responsible for understanding the implementation, validating the results, and maintaining the project.
