# Event Ticket Booking System

A full-stack Event Ticket Booking System built for the Incubyte Software Craftsperson Apprenticeship assessment.

## Tech Stack
- **Backend:** Node.js, TypeScript, Express, Prisma (v7), SQLite
- **Frontend:** React (Vite), TypeScript, Tailwind CSS, React Router, Axios
- **Testing:** Jest, Supertest
- **Authentication:** JWT (JSON Web Tokens)

## Features
- **Authentication:** Users can register and log in. Passwords are hashed using bcrypt.
- **Role-Based Access:** Users are either `USER` or `ADMIN`.
- **Event Management:** Admins can create, update, delete events, and add seats.
- **Search & Filtering:** Users can search for events by name, venue, category, and price.
- **Booking:** Users can book tickets (with real-time seat decreasing).
- **Cancellations:** Users can cancel bookings before the event starts, returning seats to the pool.

## Screenshots
![Login](./screenshots/login.png)
![Dashboard](./screenshots/dashboard.png)
![My Bookings](./screenshots/bookings.png)
## How to Run Locally

### 1. Clone the repository
```bash
git clone https://github.com/YOUR-USERNAME/event-ticket-booking.git
cd event-ticket-booking