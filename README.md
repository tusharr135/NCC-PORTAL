# SD Palghar NCC Unit Portal

A full-stack web portal for the **SD Palghar NCC Unit (3 Maharashtra Battalion)** to manage cadet enrollments, attendance, and unit information.

---

## Features

- **Cadet Enrollment** — Online application form with document uploads (photo, Aadhaar, passbook, college ID, 10th/12th certificates)
- **Admin Dashboard** — Review, approve, or reject enrollment applications with automated email notifications
- **Attendance System** — Mark and track cadet attendance by date and NCC year
- **Database Dashboard** — View and manage all enrollment records stored in SQLite
- **Status Check** — Cadets can check their application status by email
- **Email Notifications** — Automated approval/rejection emails with PDF certificates via Nodemailer
- **Authentication** — Login/Register system with protected routes
- **Black Book Reference** — NCC reference material section
- **Camps & Events** — Information on upcoming NCC camps and events
- **Dark Mode** — System-aware theme with manual toggle

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, TypeScript, Tailwind CSS v4 |
| Backend | Express.js (Node.js), TypeScript |
| Database | SQLite (via better-sqlite3) |
| Auth | Supabase |
| Email | Nodemailer (Gmail) + EmailJS (client-side) |
| PDF | PDFKit |
| Build | Vite 6, tsx |
| Routing | React Router v7 |

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Installation

```bash
git clone https://github.com/tusharr135/sd-ncc-unit-portal.git
cd sd-ncc-unit-portal
npm install
```

### Environment Setup

Copy `.env.example` to `.env.local` and fill in your credentials:

```bash
cp .env.example .env.local
```

| Variable | Description |
|----------|-------------|
| `VITE_SUPABASE_URL` | Your Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase public anon key |
| `GOOGLE_SHEET_ID` | Google Sheet ID for login logs |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | Google service account email |
| `GOOGLE_PRIVATE_KEY` | Google service account private key |
| `EMAIL_USER` | Gmail address for sending emails |
| `EMAIL_PASSWORD` | Gmail app password |
| `EMAIL_FROM_NAME` | Display name for outgoing emails |
| `VITE_EMAILJS_SERVICE_ID` | EmailJS service ID |
| `VITE_EMAILJS_TEMPLATE_APPROVAL_ID` | EmailJS approval template ID |
| `VITE_EMAILJS_TEMPLATE_REJECT_ID` | EmailJS rejection template ID |
| `VITE_EMAILJS_USER_ID` | EmailJS public user ID |

### Running the App

```bash
npm run dev
```

The server starts at `http://localhost:3000`. It runs both the Express API and Vite dev server together.

### Build for Production

```bash
npm run build
npm run preview
```

---

## Project Structure

```
├── components/         # React UI components
│   ├── AdminDashboard.tsx
│   ├── AttendanceSystem.tsx
│   ├── DatabaseDashboard.tsx
│   ├── EnrollmentForm.tsx
│   ├── Dashboard.tsx
│   └── ...
├── contexts/           # React context providers (Auth, Toast)
├── lib/                # Backend services (SQLite, email, enrollment)
├── data/               # SQLite database files (gitignored)
├── public/             # Static assets
├── server.ts           # Express server entry point
├── App.tsx             # React app root
├── index.tsx           # React DOM entry point
├── types.ts            # Shared TypeScript types
└── vite.config.ts      # Vite configuration
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/enrollments` | Get all enrollments |
| GET | `/api/enrollments/:email` | Get enrollments by email |
| POST | `/api/enrollments` | Submit new enrollment |
| PATCH | `/api/enrollments/:id/status` | Update enrollment status |
| DELETE | `/api/enrollments/:id` | Delete enrollment |
| GET | `/api/attendance` | Get all attendance records |
| POST | `/api/attendance` | Save attendance records |
| GET | `/api/users` | Get all users |
| POST | `/api/users` | Create user |
| POST | `/api/send-enrollment-status` | Send approval/rejection email |
| POST | `/api/generate-certificate` | Generate PDF certificate |

---

## Data Models

### CadetEnrollment

```ts
{
  id: string
  fullName: string
  email: string
  phone: string
  aadhaarNumber: string
  dob: string
  gender: 'male' | 'female' | 'other'
  bloodGroup: string
  address: string
  nccYear: '1st Year' | '2nd Year' | '3rd Year'
  status: 'pending' | 'approved' | 'rejected' | 'archived'
  documents: { photo, aadhaarCard, passbook, collegeIdCard, certificate10th, certificate12th }
}
```

---

## Unit Info

**SD Palghar NCC Unit**  
3 Maharashtra Battalion, Mumbai 'A'  
Email: ncc@sdpalghar.edu.in
