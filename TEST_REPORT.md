
# EventSphere – Backend Test Report

## Test Environment
- Python: 3.14.4
- Pytest: 9.2.0
- Platform: Windows 32-bit
- Framework: FastAPI
- Test client: FastAPI TestClient

## Test Execution

Command:
```bash
python -m pytest -v
```

## Test Results

| Test Module | Tests Passed |
|---|---:|
| Authentication | 10 |
| Bookings | 14 |
| Database | 1 |
| Events | 8 |
| **Total** | **33** |

- Passed: 33
- Failed: 0
- Warnings: 3
- Execution time: 8.37 seconds

## Test Coverage Areas

### Authentication
- User registration and duplicate email validation
- Login and invalid password handling
- JWT token validation
- Protected route access
- Admin and regular user authorization

### Booking Management
- Ticket booking and seat availability
- Prevention of overbooking
- Viewing personal bookings
- Booking cancellation
- Prevention of duplicate cancellation
- Booking restrictions for past events

### Database
- Database connection test

### Event Management
- Admin event creation, update and deletion
- Duplicate event code validation
- Event listing and searching
- Seat addition
- Role-based access control

## Warnings

Three deprecation warnings were reported:
- Starlette TestClient warning related to httpx.
- FastAPI `on_event` deprecation warning.
- Related FastAPI application lifecycle warning.

These warnings did not cause test failures.

## Final Result

All 33 backend tests passed successfully with zero failures.
