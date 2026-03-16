# GoCampus

GoCampus is a full-stack campus management system built with a Go REST API and a React + Vite frontend. It supports role-based teacher and student workflows for announcements, attendance, marks, notes, and class statistics, with file-based persistence for quick local setup.

## Highlights

- Role-based dashboards for teachers and students
- REST API written in Go using the standard library
- React 19 frontend powered by Vite and Tailwind CSS v4
- File-based JSON storage for lightweight development and demos
- Subject-wise attendance, marks, notes, announcements, and analytics

## Tech Stack

| Layer | Technology |
| --- | --- |
| Backend | Go, `net/http`, `encoding/json` |
| Frontend | React 19, Vite 7, Tailwind CSS v4 |
| Routing | React Router |
| Auth | Custom HMAC-SHA256 signed tokens |
| Storage | JSON files in `backend/data` |
| Icons | Lucide React |

## Project Structure

```text
go-campus/
├── backend/
│   ├── cmd/main.go
│   ├── data/
│   ├── internal/
│   │   ├── handlers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── services/
│   │   └── storage/
│   └── uploads/
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── context/
│       └── pages/
└── README.md
```

## Features

### Teacher Features

- Post campus-wide announcements
- Mark attendance by subject
- Add and manage student marks
- Share class notes
- View subject statistics such as averages and pass rates

### Student Features

- View announcements
- Track attendance by subject
- See marks with derived grade information
- Read teacher notes and study material

## API Overview

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/login` | Public | Authenticate a user |
| `GET` | `/api/health` | Public | Health check |
| `GET` | `/api/profile` | Authenticated | Return current user profile |
| `GET` | `/api/subjects` | Authenticated | List subjects |
| `GET` | `/api/students` | Teacher | List students |
| `GET`, `POST` | `/api/attendance` | Teacher | Read or mark attendance |
| `GET`, `POST` | `/api/marks` | Authenticated | Read or add marks |
| `GET`, `POST` | `/api/notes` | Authenticated | Read or add notes |
| `GET`, `POST` | `/api/announcements` | Authenticated or Teacher | Read or post announcements |
| `GET` | `/api/stats` | Teacher | View class statistics |
| `GET` | `/api/my/attendance` | Student | View personal attendance |
| `GET` | `/api/my/marks` | Student | View personal marks |

## Demo Accounts

| Role | Email | Password |
| --- | --- | --- |
| Teacher | `sarah@campus.edu` | `teacher123` |
| Teacher | `ahmed@campus.edu` | `teacher123` |
| Student | `mansoor@campus.edu` | `student123` |
| Student | `ayesha@campus.edu` | `student123` |
| Student | `bilal@campus.edu` | `student123` |

## Getting Started

### Prerequisites

- Go `1.21+`
- Node.js `20.19+` or `22.12+`

Vite 7 does not work correctly on older Node 18 releases.

### 1. Start the Backend

```bash
cd backend
go run ./cmd
```

The API starts on `http://localhost:8080`.

### 2. Start the Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend starts on `http://localhost:5173` and proxies `/api` requests to the backend.

## Development Notes

- Backend seed data is loaded from `backend/data`
- Uploaded files are served from `backend/uploads`
- The frontend includes notebook/PDF handling, so `pdfjs-dist` must be installed

## Testing

Run backend tests with:

```bash
cd backend
go test ./... -v
```

## Roadmap Ideas

- Replace file-based storage with a database backend
- Add refresh tokens and stronger session management
- Add automated frontend tests and CI workflows
- Add deployment configuration for Docker or a cloud platform
