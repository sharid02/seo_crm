# SEO Team CRM - Project Summary

> **Last Updated:** April 13, 2026  
> **Status:** Phase 1 Complete + Phase 2 In Progress (Priorities Done)

---

## 📋 Project Overview

**SEO Team CRM** is a full-stack Role-Based Task Management System built for SEO agencies. **Bosses** create and assign tasks to **Employees**, who track, work on, and submit those tasks. The system also includes direct messaging, email notifications, file uploads, password management, and task prioritization.

### Key Capabilities
- ✅ **Authentication** - JWT-based login/register
- ✅ **Role-Based Access** - Boss vs Employee roles
- ✅ **Task Management** - Full CRUD with status workflow
- ✅ **File Uploads** - Attach files to tasks and submissions
- ✅ **Email Notifications** - Task assigned/submitted/completed alerts
- ✅ **Password Reset** - Secure email-based password recovery
- ✅ **Profile Management** - Edit profile, upload avatar, change password
- ✅ **Task Priorities** - Low/Medium/High/Urgent priority levels
- ✅ **Team Messaging** - Direct messages with file attachments between users

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT (Browser)                          │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │               FRONTEND (Next.js 16 + React 19)            │  │
│  │  - Next.js App Router                                    │  │
│  │  - TypeScript 5                                         │  │
│  │  - Tailwind CSS 4 + shadcn/ui                           │  │
│  │  - React Context (Auth state)                           │  │
│  │  - Axios API client                                     │  │
│  └──────────────────────────────────────────────────────────┘  │
│                              │                                   │
│                              ▼ HTTP + JWT Bearer Token           │
└─────────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────────┐
│                        BACKEND (Django + DRF)                    │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Django REST Framework API                               │  │
│  │  - JWT Authentication (SimpleJWT)                       │  │
│  │  - Role-Based Permissions                               │  │
│  │  - Rate Limiting                                        │  │
│  │  - Email Backend (Console/SMTP)                         │  │
│  └──────────────────────────────────────────────────────────┘  │
│                              │                                   │
│                              ▼ SQL                               │
└─────────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────────┐
│                    DATABASE (PostgreSQL)                         │
│  ┌─────────────────┐          ┌─────────────────────────────┐  │
│  │   users table   │          │        tasks table          │  │
│  │  ─────────────  │          │  ─────────────────────────  │  │
│  │  id (PK)        │◄─────────┤  id (PK)                    │  │
│  │  username       │   1:M    │  title, description         │  │
│  │  email          │          │  status (pending→completed) │  │
│  │  password       │          │  priority (low→urgent)      │  │
│  │  role           │          │  created_by_id (FK)         │  │
│  │  avatar         │          │  assigned_to_id (FK)        │  │
│  └─────────────────┘          │  due_date, submission_notes │  │
│                                └─────────────────────────────┘  │
│  ┌─────────────────────────┐                                    │
│  │     task_files table    │                                    │
│  │  ─────────────────────  │                                    │
│  │  id (PK)                │                                    │
│  │  task_id (FK)           │                                    │
│  │  file (uploaded file)   │                                    │
│  │  file_type (image/doc)  │                                    │
│  │  uploaded_by (FK)       │                                    │
│  └─────────────────────────┘                                    │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🛠️ Technology Stack

### Frontend
| Technology | Version | Purpose |
|------------|---------|---------|
| Next.js | 16.1 | React framework (App Router) |
| React | 19 | UI library |
| TypeScript | 5.x | Type safety |
| Tailwind CSS | 4.x | Styling |
| shadcn/ui | latest | UI component library |
| Axios | latest | HTTP client |
| js-cookie | latest | Cookie management |

### Backend
| Technology | Version | Purpose |
|------------|---------|---------|
| Django | 6.0 | Web framework |
| Django REST Framework | 3.17+ | REST API |
| SimpleJWT | 5.5+ | JWT authentication |
| django-cors-headers | 4.9+ | CORS handling |
| python-decouple | 3.8+ | Environment variables |
| psycopg2-binary | 2.9+ | PostgreSQL driver |
| Pillow | 12.2+ | Image processing |
| django-ratelimit | 4.1+ | Rate limiting |

### Database
- **PostgreSQL** 14.x

---

## 📁 Project Structure

```
userManagement-main/
├── frontend/                          # Next.js frontend
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx               # Landing page
│   │   │   ├── layout.tsx             # Root layout
│   │   │   ├── login/page.tsx         # Login page
│   │   │   ├── register/page.tsx      # Registration page
│   │   │   ├── dashboard/page.tsx     # Dashboard (role-based)
│   │   │   ├── profile/page.tsx       # Profile management
│   │   │   ├── forgot-password/page.tsx
│   │   │   └── reset-password/page.tsx
│   │   ├── components/
│   │   │   ├── ui/                    # shadcn/ui components
│   │   │   ├── dashboard/
│   │   │   │   ├── BossDashboard.tsx
│   │   │   │   ├── EmployeeDashboard.tsx
│   │   │   │   ├── CreateTaskDialog.tsx
│   │   │   │   └── EditTaskDialog.tsx
│   │   │   └── tasks/
│   │   │       ├── TaskCard.tsx
│   │   │       ├── TaskStatusBadge.tsx
│   │   │       ├── PriorityBadge.tsx
│   │   │       ├── TaskDetailModal.tsx
│   │   │       └── FileUpload.tsx
│   │   ├── contexts/
│   │   │   └── AuthContext.tsx        # Authentication context
│   │   └── lib/
│   │       ├── api.ts                 # API client & functions
│   │       └── utils.ts               # Utility functions
│   ├── package.json
│   └── next.config.ts
│
├── backend/                           # Django backend
│   ├── core/
│   │   ├── settings.py                # Django settings
│   │   ├── urls.py                    # URL configuration
│   │   └── views.py                   # Health check views
│   ├── users/
│   │   ├── models.py                  # User, Task, TaskFile & Message models
│   │   ├── serializers.py             # DRF serializers
│   │   ├── views.py                   # API views
│   │   ├── urls.py                    # API routes
│   │   ├── validators.py              # Custom validators
│   │   ├── email_utils.py             # Email utilities
│   │   ├── auth_views.py              # Custom auth views
│   │   └── templates/emails/          # HTML email templates
│   ├── manage.py
│   ├── requirements.py                # Python dependencies
│   └── .env                           # Environment variables
│
├── postgres_setup.sql                 # Database setup script
├── ROADMAP.md                         # Feature roadmap
├── AGENTS.md                          # Agent guide
└── PROJECT.md                         # This file
```

---

## ✨ Features Implemented

### ✅ Core MVP (Complete)
| Feature | Status | Description |
|---------|--------|-------------|
| User Registration | ✅ | Sign up with role selection (Boss/Employee) |
| JWT Authentication | ✅ | Token-based auth with refresh |
| Role-Based Access | ✅ | Boss vs Employee permissions |
| Task Creation | ✅ | Boss creates and assigns tasks |
| Task Status Flow | ✅ | pending → in_progress → submitted → completed |
| Task Dashboards | ✅ | Role-specific dashboards |
| Task CRUD | ✅ | Create, Read, Update, Delete tasks |

### ✅ Phase 1 - Production Ready (Complete)
| Feature | Status | Description |
|---------|--------|-------------|
| Email System | ✅ | SMTP console/backend email support |
| Email Notifications | ✅ | Task assigned/submitted/completed emails |
| Password Reset Flow | ✅ | Request/confirm password reset via email |
| Password Validation | ✅ | Strong password requirements (8+ chars, uppercase, lowercase, digit, special) |
| Rate Limiting | ✅ | Login (5/min), Register (3/hour), Password reset (3/hour) |

### ✅ File Upload System (Complete)
| Feature | Status | Description |
|---------|--------|-------------|
| Task File Upload | ✅ | Boss uploads files when creating tasks |
| Submission File Upload | ✅ | Employee uploads files when submitting |
| File Management | ✅ | List, download, delete files |
| File Types | ✅ | Images, Documents, Archives, Others |
| File Limits | ✅ | Max 5 files, 10MB each |

### ✅ Profile Management (Complete)
| Feature | Status | Description |
|---------|--------|-------------|
| Edit Profile | ✅ | Update name, email |
| Avatar Upload | ✅ | Profile picture upload (max 2MB) |
| Avatar Display | ✅ | Shows in navbar, profile, task cards |
| Change Password | ✅ | Old + new password with validation |

### ✅ Task Editing (Complete)
| Feature | Status | Description |
|---------|--------|-------------|
| Edit Task | ✅ | Modify title, description, assignee, due date |
| Edit Files | ✅ | View/delete existing files, upload new ones |

### ✅ Phase 2 - Task Priorities (Complete)
| Feature | Status | Description |
|---------|--------|-------------|
| Priority Levels | ✅ | Low, Medium, High, Urgent |
| Priority Badge | ✅ | Color-coded badges with icons |
| Create with Priority | ✅ | Select priority when creating task |
| Edit Priority | ✅ | Change priority when editing |
| Display Priority | ✅ | Shows on cards and detail views |

---

## 🔌 API Endpoints

### Authentication
| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/api/token/` | POST | No | Login - get JWT tokens |
| `/api/token/refresh/` | POST | No | Refresh access token |
| `/api/register/` | POST | No | Register new user |
| `/api/me/` | GET | Yes | Get current user |
| `/api/me/` | PATCH | Yes | Update profile |
| `/api/change-password/` | POST | Yes | Change password |
| `/api/avatar/` | POST | Yes | Upload avatar |
| `/api/avatar/` | DELETE | Yes | Remove avatar |
| `/api/password-reset-request/` | POST | No | Request password reset |
| `/api/password-reset-confirm/` | POST | No | Confirm password reset |

### Users
| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/api/users/` | GET | Yes | List all users |
| `/api/employees/` | GET | Yes (Boss) | List employees |

### Tasks - Boss
| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/api/tasks/create/` | POST | Yes (Boss) | Create task with files |
| `/api/tasks/created/` | GET | Yes (Boss) | List created tasks |
| `/api/tasks/dashboard/boss/` | GET | Yes (Boss) | Boss dashboard stats |
| `/api/tasks/<id>/` | GET | Yes (Boss) | Get task details |
| `/api/tasks/<id>/` | PUT | Yes (Boss) | Update task |
| `/api/tasks/<id>/` | DELETE | Yes (Boss) | Delete task |

### Tasks - Employee
| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/api/tasks/assigned/` | GET | Yes (Employee) | List assigned tasks |
| `/api/tasks/dashboard/employee/` | GET | Yes (Employee) | Employee dashboard |
| `/api/tasks/<id>/update/` | PUT | Yes (Employee) | Update task status |
| `/api/tasks/<id>/submit/` | POST | Yes (Employee) | Submit task with files |

### Files
| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/api/tasks/<task_id>/files/` | GET | Yes | List task files |
| `/api/tasks/<task_id>/files/upload/` | POST | Yes | Upload files to task |
| `/api/files/<file_id>/delete/` | DELETE | Yes | Delete a file |

---

## 🗄️ Database Schema

### `users` Table
| Column | Type | Description |
|--------|------|-------------|
| id | BigInt (PK) | Auto-generated ID |
| username | VARCHAR(150) | Unique username |
| email | VARCHAR(254) | Email address |
| password | VARCHAR(128) | Hashed password (PBKDF2) |
| first_name | VARCHAR(150) | First name |
| last_name | VARCHAR(150) | Last name |
| role | VARCHAR(20) | `boss` or `employee` |
| avatar | VARCHAR(100) | Profile picture path |
| is_active | Boolean | Account active status |
| date_joined | DateTime | Registration date |

### `tasks` Table
| Column | Type | Description |
|--------|------|-------------|
| id | BigInt (PK) | Auto-generated ID |
| title | VARCHAR(200) | Task title |
| description | TEXT | Task description |
| created_by_id | BigInt (FK) | Boss who created |
| assigned_to_id | BigInt (FK) | Employee assigned |
| status | VARCHAR(20) | pending/in_progress/submitted/completed |
| priority | VARCHAR(20) | low/medium/high/urgent |
| due_date | DateTime | Task deadline |
| submission_notes | TEXT | Employee submission notes |
| submitted_at | DateTime | When task was submitted |
| created_at | DateTime | Creation timestamp |
| updated_at | DateTime | Last update timestamp |

### `task_files` Table
| Column | Type | Description |
|--------|------|-------------|
| id | BigInt (PK) | Auto-generated ID |
| task_id | BigInt (FK) | Associated task |
| file | VARCHAR(100) | File path |
| filename | VARCHAR(255) | Original filename |
| file_type | VARCHAR(20) | image/document/archive/other |
| file_size | Integer | File size in bytes |
| uploaded_by_id | BigInt (FK) | Uploader user |
| uploaded_at | DateTime | Upload timestamp |
| is_submission_file | Boolean | True if employee submission |

---

## 🚀 Running the Project

### Prerequisites
- Node.js 18+ & npm
- Python 3.12+
- PostgreSQL 14+

### 1. Start PostgreSQL
```bash
brew services start postgresql@14
# Or verify it's running:
pg_isready
```

### 2. Setup Database
```bash
psql -d postgres -f postgres_setup.sql
```

### 3. Start Backend
```bash
cd backend
source venv_new/bin/activate  # Use venv_new
python manage.py migrate
python manage.py runserver
# Backend: http://localhost:8000
```

### 4. Start Frontend
```bash
cd frontend
npm install
npm run dev
# Frontend: http://localhost:3000
```

---

## 📊 Task Status Flow

```
┌─────────┐     Boss creates      ┌─────────────┐
│  NONE   │ ────────────────────► │   PENDING   │
└─────────┘                       └──────┬──────┘
                                         │
                    Employee clicks        │
                    "Start Task"           ▼
                                  ┌─────────────┐
                                  │ IN_PROGRESS │
                                  └──────┬──────┘
                                         │
                    Employee adds        │
                    notes & files        ▼
                                  ┌─────────────┐
                                  │  SUBMITTED  │
                                  └──────┬──────┘
                                         │
                    Boss reviews         │
                    & approves           ▼
                                  ┌─────────────┐
                                  │  COMPLETED  │
                                  └─────────────┘
```

---

## 🔐 Security Features

| Feature | Implementation |
|---------|---------------|
| Password Hashing | Django PBKDF2 (260k iterations) |
| JWT Tokens | Access: 1 day, Refresh: 7 days |
| Rate Limiting | 5/min login, 3/hour register |
| CORS | Configured for localhost development |
| Input Validation | Backend validation on all endpoints |
| File Validation | Type & size checks on uploads |
| Password Policy | Min 8 chars, mixed case, digit, special |

---

## 🎯 Remaining Features (Roadmap)

### Phase 2 - In Progress
- [x] **Task Priorities** - ✅ Done
- [x] **Team Messaging** - ✅ Done
- [ ] **Task Categories/Tags** - Color-coded categories
- [ ] **Search & Filter** - Search by title, filter by status/priority
- [ ] **Task Comments** - Comment thread on each task

### Phase 3 - Medium Priority
- [ ] **Reporting & Analytics** - Charts and dashboards
- [ ] **Task Templates** - Save frequently used tasks
- [ ] **Recurring Tasks** - Daily/weekly/monthly

### Phase 4 - Future Enhancements
- [ ] **Real-time Updates** - WebSockets
- [ ] **Push Notifications** - Browser notifications
- [ ] **Mobile App** - PWA or React Native
- [ ] **Third-party Integrations** - Slack, Google Calendar

---

## 📝 Notes

- **Environment**: Development setup uses console email backend. For production, configure SMTP in `.env`
- **Media Files**: Uploaded files stored in `backend/media/` directory
- **Database**: PostgreSQL required. SQLite not supported due to JSON fields
- **Avatar Storage**: Profile pictures stored at `media/avatars/<user_id>/`
- **Task Files**: Task attachments stored at `media/tasks/<task_id>/`

---

*This document should be updated as new features are implemented.*
