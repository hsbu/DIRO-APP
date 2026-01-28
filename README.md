# DIRO Pilates Studio - Booking System

A full-stack web application for booking Pilates reformer sessions at DIRO Studio. Made for assignment of Web Developer intern at DIRO.

## Overview

DIRO Pilates is a modern booking platform that allows users to:
- Browse available dates and time slots
- Select from 6 private reformer courts
- Make secure reservations with their account
- View and manage their bookings

## Tech Stack

| Component | Technology |
|-----------|------------|
| Frontend | Next.js 15, React, TypeScript, Tailwind CSS |
| Backend | Go (Gin framework), GORM |
| Database | PostgreSQL 15 |
| Auth | JWT-based authentication |

## Project Structure

```
DIRO-APP/
├── frontend/          # Next.js frontend application
│   ├── src/
│   │   ├── app/       # Pages and routes
│   │   ├── components/ # Reusable UI components
│   │   ├── lib/       # API utilities
│   │   └── services/  # API service layer
│   └── public/        # Static assets (court images, etc.)
├── backend/           # Go backend API
│   ├── handlers.go    # API route handlers
│   ├── models.go      # Database models
│   ├── auth.go        # Authentication logic
│   └── schema.sql     # Database schema
└── docker-compose.yml # Container orchestration
```

## Getting Started with Docker

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running

### Quick Start

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd DIRO-APP
   ```

2. **Build the containers**
   ```bash
   docker compose build
   ```

3. **Start the application**
   ```bash
   docker compose up -d
   ```

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8080

5. **Stop the application**
   ```bash
   docker compose down
   ```

### Environment Variables

The following environment variables are configured in `docker-compose.yml`:

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API URL | `http://localhost:8080/api` |
| `JWT_SECRET` | Secret key for JWT tokens | Change in production! |
| `DB_HOST` | Database host | `db` |
| `DB_PORT` | Database port | `5432` |
| `DB_USER` | Database user | `postgres` |
| `DB_PASSWORD` | Database password | `postgres` |
| `DB_NAME` | Database name | `diro_pilates` |

## Production Deployment

For production, update `docker-compose.yml`:

1. Change `JWT_SECRET` to a secure random string
2. Update database credentials
3. Set `NEXT_PUBLIC_API_URL` to your production API domain
4. Consider adding HTTPS with a reverse proxy (nginx/traefik)

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | User registration |
| POST | `/api/auth/login` | User login |
| GET | `/api/dates` | Get available dates |
| GET | `/api/timeslots` | Get available time slots |
| GET | `/api/courts` | Get available courts |
| POST | `/api/reservations` | Create a booking |
| GET | `/api/reservations` | Get user's bookings |
| GET | `/api/reservations/:id` | Get booking details |
| DELETE | `/api/reservations/:id` | Cancel a booking |

## License

Private - DIRO Pilates Studio
