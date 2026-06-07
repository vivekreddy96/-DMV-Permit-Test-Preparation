# DMV Permit Test Preparation App

A full-stack practice test application for DMV permit exam preparation. Built with React, Node.js, Express, and MySQL as a student portfolio project.

## Features

- User registration and login (JWT authentication)
- Multiple-choice practice tests by category
- 15-minute timer per test
- Score calculation with pass/fail (80% threshold)
- Progress tracking (attempts, average score, best score)
- Review incorrect answers after each test
- Dashboard with completed test history
- Admin panel to add, edit, and delete questions

## Tech Stack

| Layer    | Technology              |
|----------|-------------------------|
| Frontend | React, Tailwind CSS, Vite |
| Backend  | Node.js, Express.js     |
| Database | MySQL                   |
| Auth     | JWT, bcrypt             |

## Project Structure

```
├── backend/
│   ├── config/         # Database connection
│   ├── database/       # SQL schema and seed data
│   ├── middleware/     # Auth middleware
│   ├── routes/         # API routes
│   ├── scripts/        # DB setup script
│   └── server.js
├── frontend/
│   └── src/
│       ├── api/        # API client
│       ├── components/ # Navbar, ProtectedRoute
│       ├── context/    # Auth state
│       └── pages/      # App pages
└── README.md
```

## Prerequisites

- Node.js 18+
- MySQL 8+ (running locally)

## Setup

### 1. Database

Create a MySQL user/database or use root. Copy the backend env file:

```bash
cd backend
cp .env.example .env
```

Edit `.env` with your MySQL credentials:

```
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=dmv_permit_test
JWT_SECRET=your_random_secret_key_here
```

Run the setup script to create the database, tables, and seed 30 sample questions:

```bash
npm install
npm run setup-db
```

> **Important:** Always start the backend from the `backend/` folder (or use `npm run dev` from there) so `.env` is loaded correctly.

If setup fails, verify MySQL is running and `DB_PASSWORD` in `.env` matches your MySQL root password.

### 2. Backend

```bash
cd backend
npm run dev
```

API runs at `http://localhost:5000`

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs at `http://localhost:3000`

## Default Admin Account

After running `setup-db`:

- **Email:** admin@dmvtest.local
- **Password:** admin123

Regular users can register from the login page.

## API Endpoints

| Method | Endpoint                    | Description              |
|--------|-----------------------------|--------------------------|
| POST   | /api/auth/register          | Register new user        |
| POST   | /api/auth/login             | Login                    |
| GET    | /api/auth/me                | Get current user         |
| GET    | /api/categories             | List categories          |
| GET    | /api/tests/questions/:id    | Get questions by category|
| POST   | /api/tests/submit           | Submit test answers      |
| GET    | /api/tests/progress         | User progress stats      |
| GET    | /api/tests/review/:id       | Review a past attempt    |
| GET    | /api/admin/questions        | List all questions       |
| POST   | /api/admin/questions        | Add question             |
| PUT    | /api/admin/questions/:id    | Update question          |
| DELETE | /api/admin/questions/:id    | Delete question          |

## Question Categories

1. Road Signs (8 questions)
2. Traffic Laws (8 questions)
3. Safe Driving (7 questions)
4. Parking & Turns (7 questions)

## License

MIT — free to use for learning and portfolio purposes.
