# SEO Team CRM

A focused task and team management platform for SEO agencies. Built with a Next.js frontend and Django REST API backend.

## Overview

SEO Team CRM helps agencies manage their workflow between bosses and employees:

- **Bosses** create and assign tasks, approve new employees, monitor progress, and communicate with the team.
- **Employees** view their assigned work, update status, submit files and notes, and message other users.
- **Real-time messaging** with file attachments keeps all project communication in one place.
- **Role-based access control** ensures employees only see what they need.

## Key Features

| Feature | Description |
|---------|-------------|
| JWT Authentication | Secure token-based auth with refresh tokens |
| Role-Based Access | Separate dashboards and permissions for Boss and Employee |
| Employee Approvals | Public registration creates pending accounts; Boss approval required |
| Task Management | Boss creates/assigns tasks; employees update status and submit deliverables |
| Task Status Flow | `pending → in_progress → submitted → completed` |
| File Uploads | Attach files to tasks and submissions |
| Email Notifications | Task assigned / submitted / completed alerts (console backend in dev) |
| Direct Messaging | 1-on-1 chat with file attachments between any users |
| Profile Management | Edit profile, upload avatar, change password |
| Password Reset | Secure email-based password recovery |
| Landing Page | Animated SEO-team marketing page with dashboard preview |

## Technology Stack

### Frontend
- Next.js 16 (App Router)
- React 19
- TypeScript 5
- Tailwind CSS 4
- shadcn/ui
- Axios, js-cookie, lucide-react, framer-motion

### Backend
- Django 4.2+
- Django REST Framework
- djangorestframework-simplejwt
- django-cors-headers
- django-csp
- python-decouple
- psycopg2-binary
- Pillow

### Database
- PostgreSQL

## Project Structure

```
.
├── frontend/           # Next.js frontend
│   ├── src/
│   │   ├── app/        # App Router pages
│   │   │   ├── page.tsx              # Landing page
│   │   │   ├── layout.tsx            # Root layout with AuthProvider
│   │   │   ├── login/page.tsx        # Login page
│   │   │   ├── register/page.tsx     # Employee registration (pending approval)
│   │   │   ├── dashboard/page.tsx    # Role-based task dashboard
│   │   │   ├── profile/page.tsx      # User profile & avatar
│   │   │   ├── forgot-password/page.tsx
│   │   │   └── reset-password/page.tsx
│   │   ├── components/
│   │   │   ├── ui/                   # shadcn/ui components
│   │   │   ├── tasks/                # Task-related components
│   │   │   ├── chat/                 # Messaging components
│   │   │   └── dashboard/            # Dashboard components
│   │   ├── contexts/
│   │   │   └── AuthContext.tsx
│   │   └── lib/
│   │       ├── api.ts                # API client
│   │       └── utils.ts
│   ├── package.json
│   ├── next.config.ts
│   └── tsconfig.json
├── backend/           # Django backend API
│   ├── core/          # Django project configuration
│   ├── users/         # Users Django app
│   │   ├── models.py  # User, Task, TaskFile, Message models
│   │   ├── serializers.py
│   │   ├── views.py   # API views with RBAC
│   │   ├── urls.py    # API routes
│   │   ├── admin.py
│   │   ├── auth_views.py
│   │   ├── email_utils.py
│   │   └── migrations/
│   ├── manage.py
│   ├── requirements.py
│   └── .env
└── postgres_setup.sql
```

## Build and Development Commands

### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start development server (Turbopack enabled)
npm run dev

# Build for production
npm run build

# Run ESLint
npm run lint
```

Frontend runs on http://localhost:3000

### Backend

```bash
cd backend

# Create and activate virtual environment
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install Django djangorestframework djangorestframework-simplejwt django-cors-headers django-csp python-decouple psycopg2-binary Pillow

# Copy environment variables
cp .env.example .env

# Run migrations
python manage.py migrate

# Start development server
python manage.py runserver

# Create superuser for Django Admin
python manage.py createsuperuser
```

Backend runs on http://localhost:8000
Django Admin is available at http://localhost:8000/admin/

## API Endpoints

All API routes are prefixed with `/api/`.

### Authentication
| Endpoint | Method | Auth Required | Description |
|----------|--------|---------------|-------------|
| `/api/register/` | POST | No | Register new employee (pending approval) |
| `/api/token/` | POST | No | Obtain JWT tokens |
| `/api/token/refresh/` | POST | No | Refresh access token |
| `/api/logout/` | POST | Yes | Blacklist refresh token |
| `/api/me/` | GET | Yes | Get current user info |

### User Management
| Endpoint | Method | Auth Required | Description |
|----------|--------|---------------|-------------|
| `/api/users/` | GET | Yes | List all users (excludes current) |
| `/api/employees/` | GET | Yes (Boss) | List all approved employees |
| `/api/employees/pending/` | GET | Yes (Boss) | List pending employee approvals |
| `/api/employees/create/` | POST | Yes (Boss) | Create pre-approved employee account |
| `/api/employees/<id>/approve/` | POST | Yes (Boss) | Approve a pending employee |
| `/api/employees/<id>/reject/` | POST | Yes (Boss) | Reject and delete pending employee |

### Task Management - Boss
| Endpoint | Method | Auth Required | Description |
|----------|--------|---------------|-------------|
| `/api/tasks/create/` | POST | Yes (Boss) | Create and assign task |
| `/api/tasks/created/` | GET | Yes (Boss) | List tasks created by boss |
| `/api/tasks/dashboard/boss/` | GET | Yes (Boss) | Boss dashboard stats |
| `/api/tasks/<id>/` | GET/PUT/DELETE | Yes (Boss) | Task detail/update/delete |

### Task Management - Employee
| Endpoint | Method | Auth Required | Description |
|----------|--------|---------------|-------------|
| `/api/tasks/assigned/` | GET | Yes (Employee) | List tasks assigned to employee |
| `/api/tasks/dashboard/employee/` | GET | Yes (Employee) | Employee dashboard stats |
| `/api/tasks/<id>/update/` | PUT | Yes (Employee) | Update task status |
| `/api/tasks/<id>/submit/` | POST | Yes (Employee) | Submit task with notes/files |

### File Management
| Endpoint | Method | Auth Required | Description |
|----------|--------|---------------|-------------|
| `/api/tasks/<task_id>/files/` | GET | Yes | List task files |
| `/api/tasks/<task_id>/files/upload/` | POST | Yes | Upload files |
| `/api/files/<file_id>/delete/` | DELETE | Yes | Delete a file |

### Messaging
| Endpoint | Method | Auth Required | Description |
|----------|--------|---------------|-------------|
| `/api/messages/` | GET/POST | Yes | List/send messages with a user |
| `/api/messages/mark-read/` | POST | Yes | Mark messages from sender as read |
| `/api/messages/conversations/` | GET | Yes | List all conversations |
| `/api/messages/unread-count/` | GET | Yes | Get total unread message count |

## Database Schema

### `users` Table
Custom user model with role and approval fields.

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
Uploaded files associated with tasks and submissions.

### `messages` Table
Direct messages between users with optional file attachments.

## Security Considerations

1. **CORS** configured via environment variables.
2. **SECRET_KEY** loaded from `.env`.
3. **JWT Tokens** stored in cookies with secure flags.
4. **Passwords** hashed with Django's PBKDF2 hasher.
5. **RBAC** enforced via custom permission classes.
6. **Employee Approval** required before login.
7. **Boss Auto-Approve** allows immediate login.
8. **Security Headers** enabled via Django middleware and django-csp.

## Roadmap

See `ROADMAP.md` for planned features, including:

- Analytics integrations (Google Search Console, GA4)
- Content calendar for SEO campaigns
- Backlink tracking
- Rank monitoring APIs
- Real-time notifications via WebSockets

---

*Last Updated: June 2026*
# seo_crm
