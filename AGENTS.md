# SEO Team CRM - Agent Guide

## Project Overview

This is a full-stack User Management application with a Next.js frontend and Django REST API backend.

**Key Features:**
- **SEO Team CRM Landing Page** with scroll-triggered animations, interactive dashboard preview, and modern UI
- User registration and login with JWT authentication
- **Role-based access control (Boss vs Employee)**
- **Public registration creates Employee accounts (pending Boss approval)**
- **Boss can approve/reject pending employee registrations**
- **Boss can create pre-approved Employee accounts directly**
- **Boss accounts can only be created by existing Bosses or Django admin**
- **Boss can create, assign, and monitor tasks for employees**
- **Boss and employees can message each other with file attachments**
- **Employees can view, start, and submit tasks with notes**
- **Real-time messaging between all users (boss ↔ employee, employee ↔ employee)**
- **Chat supports text messages, photos, and document attachments**
- Protected dashboards with role-specific views

**Technology Stack:**
- **Frontend:** Next.js 16 (App Router), React 19, TypeScript 5, Tailwind CSS 4, shadcn/ui, Framer Motion
- **Backend:** Django 4.2+, Django REST Framework, JWT Authentication
- **Database:** PostgreSQL

## Project Structure

```
.
├── frontend/           # Next.js frontend application
│   ├── src/
│   │   ├── app/       # Next.js App Router pages
│   │   │   ├── page.tsx              # Landing page (SEO Team CRM marketing page)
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
│   │   │   │   ├── TaskCard.tsx
│   │   │   │   └── TaskStatusBadge.tsx
│   │   │   ├── chat/                 # Messaging components
│   │   │   │   └── ChatPanel.tsx
│   │   │   └── dashboard/            # Dashboard components
│   │   │       ├── BossDashboard.tsx
│   │   │       ├── EmployeeDashboard.tsx
│   │   │       ├── CreateTaskDialog.tsx
│   │   │       └── CreateEmployeeDialog.tsx
│   │   ├── contexts/
│   │   │   └── AuthContext.tsx       # React context for auth state
│   │   └── lib/
│   │       ├── api.ts                # API client and all functions
│   │       └── utils.ts              # Utility functions
│   ├── package.json
│   ├── next.config.ts
│   └── tsconfig.json
├── backend/           # Django backend API
│   ├── core/          # Django project configuration
│   │   ├── settings.py
│   │   ├── urls.py
│   │   ├── views.py
│   │   ├── asgi.py
│   │   └── wsgi.py
│   ├── users/         # Users Django app
│   │   ├── models.py  # User, Task, TaskFile, Message models
│   │   ├── serializers.py
│   │   ├── views.py   # All API views with RBAC
│   │   ├── urls.py    # All API routes
│   │   ├── admin.py   # Django Admin configuration
│   │   ├── auth_views.py  # Custom JWT auth with rate limiting & blacklist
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

# Start production server
npm run start

# Run ESLint
npm run lint
```

**Frontend runs on:** http://localhost:3000

### Backend

```bash
cd backend

# Activate virtual environment
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install Django djangorestframework djangorestframework-simplejwt django-cors-headers python-decouple psycopg2-binary

# Run migrations (IMPORTANT: Required after model changes)
python manage.py migrate

# Start development server
python manage.py runserver

# Create superuser (for Django Admin access)
python manage.py createsuperuser

# Access Django Admin at http://localhost:8000/admin/
```

**Backend runs on:** http://localhost:8000

### Database Setup

```bash
# Run the PostgreSQL setup script
psql -U postgres -f postgres_setup.sql

# Create migrations for new models (if needed)
python manage.py makemigrations

# Apply migrations
python manage.py migrate
```

## API Endpoints

All API routes are prefixed with `/api/`.

### Authentication
| Endpoint | Method | Auth Required | Description |
|----------|--------|---------------|-------------|
| `/api/register/` | POST | No | Register new employee (pending approval) |
| `/api/token/` | POST | No | Obtain JWT tokens (access: 15 min, refresh: 7 days) |
| `/api/token/refresh/` | POST | No | Refresh access token |
| `/api/logout/` | POST | Yes | Blacklist refresh token (secure logout) |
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

### Task Management - Boss Only
| Endpoint | Method | Auth Required | Description |
|----------|--------|---------------|-------------|
| `/api/tasks/create/` | POST | Yes (Boss) | Create and assign task |
| `/api/tasks/created/` | GET | Yes (Boss) | List tasks created by boss |
| `/api/tasks/dashboard/boss/` | GET | Yes (Boss) | Boss dashboard stats |
| `/api/tasks/<id>/` | GET | Yes (Boss) | Get task details |
| `/api/tasks/<id>/` | PUT | Yes (Boss) | Update task |
| `/api/tasks/<id>/` | DELETE | Yes (Boss) | Delete task |

### Task Management - Employee
| Endpoint | Method | Auth Required | Description |
|----------|--------|---------------|-------------|
| `/api/tasks/assigned/` | GET | Yes (Employee) | List tasks assigned to employee |
| `/api/tasks/dashboard/employee/` | GET | Yes (Employee) | Employee dashboard stats |
| `/api/tasks/<id>/update/` | PUT | Yes (Employee) | Update task status |
| `/api/tasks/<id>/submit/` | POST | Yes (Employee) | Submit task with notes |

### Messaging
| Endpoint | Method | Auth Required | Description |
|----------|--------|---------------|-------------|
| `/api/messages/` | GET/POST | Yes | List/send messages with a user (supports text + files) |
| `/api/messages/mark-read/` | POST | Yes | Mark messages from sender as read |
| `/api/messages/conversations/` | GET | Yes | List all conversations with unread counts |
| `/api/messages/unread-count/` | GET | Yes | Get total unread message count |

## Role-Based Access Control (RBAC)

### User Roles

**Boss:**
- Can create tasks and assign to employees
- Can view all tasks they created
- Can mark submitted tasks as complete
- Can delete tasks
- Can approve or reject pending employee registrations via dashboard
- Can create pre-approved employee accounts directly via dashboard
- Can delete employee accounts from Team Overview
- Can view employee profiles (click on team member)
- Can message employees directly from their profile
- Access to team overview and employee stats with interactive member cards
- Boss accounts can log in immediately (auto-approved)
- Boss accounts can only be created by existing Bosses or Django admin/superuser

**Employee:**
- Can view tasks assigned to them
- Can start tasks (pending → in_progress)
- Can submit tasks with notes (in_progress → submitted)
- Cannot modify tasks after submission
- Can message any other user (boss or employee) with text and file attachments
- Self-registration creates a pending account — must be approved by a Boss before login

### Task Status Flow

```
pending → in_progress → submitted → completed
   ↑           ↑            ↑
Employee   Employee    Boss reviews
starts     submits     and approves
```

## Authentication Flow

1. **Registration:** `POST /api/register/` — creates employee account (pending approval)
2. **Boss Approval:** Boss reviews and approves pending employees via dashboard or Django Admin
3. **Login:** `POST /api/token/` → receives `{access, refresh}` tokens
   - **Boss accounts:** Can log in immediately (auto-approved)
   - **Employee accounts:** Blocked until approved by a Boss
4. **Token Storage:** Tokens stored in cookies with `SameSite=Strict` and `Secure` (HTTPS only) flags
5. **Authenticated Requests:** Access token sent in `Authorization: Bearer <token>` header
6. **Token Expiry:** Access token expires in 15 minutes, refresh token in 7 days
7. **Logout:** `POST /api/logout/` with refresh token → blacklists the refresh token
8. **Token Rotation:** Refresh tokens are rotated on use and old ones are blacklisted

## Django Admin

Django Admin is available at `/admin/` for superusers to manage all data.

### Access
```
URL: http://localhost:8000/admin/
Login: superuser credentials (created via createsuperuser)
```

### What You Can Manage
| Section | Actions |
|---------|---------|
| **Users** | Create/edit users, change roles (boss/employee), approve/reject employees, reset passwords |
| **Tasks** | View all tasks, edit status, reassign |
| **Task Files** | View uploaded files |
| **Groups** | Manage Django permission groups |

### Creating a Boss Account via Django Admin
1. Go to **Users** → Click **"Add user"**
2. Enter username and password
3. Click **Save**
4. On the detail page:
   - **Role** → Select **"boss"**
   - **Is approved** → Check (optional, bosses auto-approve)
5. Click **Save**
6. The new boss can now log in at the frontend login page

### User Model Fields (Django Admin)
- `role` — `"boss"` or `"employee"`
- `is_approved` — Employee must be approved before login (bosses bypass this)
- `is_staff` — Django staff status (for admin access)
- `is_superuser` — Full admin access to Django Admin
- `avatar` — Profile picture upload

## Environment Variables

### Backend (`backend/.env`)

Copy `.env.example` to `.env` and configure:

```bash
cp backend/.env.example backend/.env
```

```env
# Required
SECRET_KEY=your-strong-secret-key-here
DEBUG=True
DB_NAME=user_management
DB_USER=admin
DB_PASSWORD=your-db-password
DB_HOST=localhost
DB_PORT=5432

# CORS (development)
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
CORS_ALLOW_ALL_ORIGINS=False

# Production security (enable after HTTPS setup)
SECURE_SSL_REDIRECT=False
SECURE_HSTS_SECONDS=0
SESSION_COOKIE_SECURE=False
CSRF_COOKIE_SECURE=False
```

**Important:**
- Generate a strong `SECRET_KEY` for production: `python -c "import secrets; print(secrets.token_urlsafe(50))"`
- Never commit `.env` files with real credentials
- Set `DEBUG=False` and configure `ALLOWED_HOSTS` in production
- Enable `SECURE_SSL_REDIRECT`, `SECURE_HSTS_SECONDS`, and secure cookies only after HTTPS is working

## Code Style Guidelines

### Frontend (TypeScript/React)

- **Components:** Functional components with explicit return types
- **Styling:** Tailwind CSS with shadcn/ui design system
- **State Management:** React Context for global auth state
- **API Calls:** Centralized in `lib/api.ts` using Axios
- **File Naming:** PascalCase for components, camelCase for utilities
- **Imports:** Use `@/` alias for project imports
- **Documentation:** JSDoc comments for complex components

### Backend (Python/Django)

- **Models:** Use type hints, inherit from Django base classes
- **Views:** Class-based views for CRUD, function views for simple endpoints
- **Serializers:** Explicit `Meta` classes with `fields` and `extra_kwargs`
- **Docstrings:** Use triple quotes for module/file documentation
- **Environment:** Use `python-decouple` for all configurable settings
- **Permissions:** Custom permission classes for RBAC

## Key Dependencies

### Frontend
- `next` - Next.js framework
- `react`, `react-dom` - React library
- `axios` - HTTP client
- `js-cookie` - Cookie management
- `lucide-react` - Icon library
- `tailwindcss` - CSS framework
- `@radix-ui/*` - UI primitives
- `class-variance-authority` - Component variants
- `framer-motion` - Animation library for React

### Backend
- `Django` - Web framework
- `djangorestframework` - REST API
- `djangorestframework-simplejwt` - JWT authentication
- `django-cors-headers` - CORS handling
- `django-csp` - Content Security Policy headers
- `python-decouple` - Environment variables
- `psycopg2-binary` - PostgreSQL driver

## Testing

### Frontend
- ESLint configuration in `eslint.config.mjs`
- No test framework currently configured

### Backend
- Django's built-in test framework is available
- No test suite is currently configured (legacy tests were removed during the SEO-team pivot)

## Security Considerations

1. **CORS:** `CORS_ALLOWED_ORIGINS` is configured via env. `CORS_ALLOW_ALL_ORIGINS=False` by default.
2. **SECRET_KEY:** Loaded from `.env` via `python-decouple`. No hardcoded fallback.
3. **JWT Tokens:** Stored in cookies with 15-minute access / 7-day refresh expiry. `SameSite=Strict` and `Secure` flags set. Refresh tokens are blacklisted on logout.
4. **Passwords:** Hashed using Django's default hasher (PBKDF2).
5. **Allowed Hosts:** Configured via `ALLOWED_HOSTS` env var. Defaults to localhost only.
6. **RBAC:** Proper permission classes enforce role-based access on all endpoints.
7. **Employee Approval:** New employee registrations are pending by default. Bosses must approve them before login.
8. **Boss Auto-Approve:** Boss accounts bypass approval checks and can log in immediately.
9. **Superuser:** Create a superuser for Django Admin access to manage all users and data.
10. **Security Headers:** `SecurityMiddleware` enabled. `X_FRAME_OPTIONS=DENY`, `SECURE_CONTENT_TYPE_NOSNIFF=True`, `SECURE_BROWSER_XSS_FILTER=True`, `SECURE_REFERRER_POLICY=strict-origin-when-cross-origin`.
11. **Content Security Policy (CSP):** Configured via `django-csp`. Default policy is restrictive (`'self'` only). Scripts/styles allow `'unsafe-inline'` for React compatibility. Frame ancestors set to `'none'` (clickjacking protection).
12. **Next.js Security Headers:** `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Strict-Transport-Security`, `Permissions-Policy`, `X-XSS-Protection`.
13. **HTTPS Settings:** `SECURE_SSL_REDIRECT`, `SECURE_HSTS_SECONDS`, secure cookies are env-controlled. Enable only after HTTPS is confirmed working.

## Deployment Notes

- **Frontend:** Optimized for Vercel deployment
- **Backend:** Use gunicorn with whitenoise for static files
- **Database:** PostgreSQL required for production
- **Environment:** Never commit `.env` files with real credentials

## Common Issues

1. **CORS Errors:** Ensure backend is running and CORS_ALLOW_ALL_ORIGINS is True for development
2. **Database Connection:** Verify PostgreSQL is running and credentials in `.env` are correct
3. **Migrations:** Run `python manage.py migrate` after model changes
4. **Module Not Found:** Activate virtual environment before running backend commands
5. **Permission Denied:** Check user role matches the required permission for the endpoint
6. **Chat not loading:** Ensure both frontend and backend servers are running. Check browser console for API errors.
7. **Team member click not working:** Ensure `EmployeeStats` interface is imported. Check browser console for TypeScript errors.
