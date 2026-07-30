> **Note:** The foreign-trade module mentioned below has since been removed. The project is now **SEO Team CRM**, focused on task management and team messaging. Security recommendations remain valid for the current codebase.
>
> This is a solid foundation. Here's a comprehensive, prioritized production readiness roadmap.

1.Critical
CORS & Secrets
You have CORS_ALLOW_ALL_ORIGINS = True and a hardcoded SECRET_KEY. These are production breakers.
Move SECRET_KEY to env vars, never commit it
Set CORS_ALLOWED_ORIGINS to your actual domain only
Add DEBUG=False in production, set ALLOWED_HOSTS
Use django-environ or python-decouple strictly

2.Critical
JWT Token Security
Tokens stored in plain cookies with 1-day expiry. Vulnerable to XSS theft in current config.
Set HttpOnly + Secure flags on JWT cookies
Add SameSite=Strict or Lax to prevent CSRF
Shorten access token to 15 min, keep 7-day refresh
Implement token blacklist on logout (SimpleJWT has this built-in)

3. High
API Security Headers
Django doesn't add security headers by default. Add these to harden your backend responses.
Enable django.middleware.security.SecurityMiddleware
Set SECURE_HSTS_SECONDS, X_FRAME_OPTIONS, CONTENT_TYPE_NOSNIFF
Add CSP header via django-csp
Add Next.js security headers in next.config.ts



4. High
File Upload Hardening
Your uploads allow 5 files × 10MB. Without server-side enforcement, this is a DoS vector.
Validate MIME types server-side, not just extension
Scan uploads with ClamAV or similar (python-clamd)
Store files in S3/R2, never in Django's media root
Generate signed URLs for file access, not direct paths


5.High
Input Validation & SQL
DRF handles basic validation, but free-text fields should still be sanitized against XSS.
Sanitize all free-text fields against XSS
Use select_related / prefetch_related everywhere (ORM is already safe)


6. Medium
Audit Logging
Tasks and user role changes have no audit trail.
Add django-auditlog or django-simple-history
Log all task status changes with who + when
Expose audit log in admin panel for bosses

Here's the full picture of where your project stands and what to tackle next.


**Your biggest 5 wins, in order:**

First, fix the security blockers — `CORS_ALLOW_ALL_ORIGINS = True` and a hardcoded `SECRET_KEY` would get you pwned in hours on a real server. These take about 30 minutes to fix.

Second, connect a real email provider (Resend is easiest, ~10 min setup). Right now zero notifications reach any user, which means your whole email system effectively doesn't exist.

Third, store uploaded files in S3 or Cloudflare R2. Every time you redeploy your Django server, all trade documents, avatars, and task attachments are wiped. This is silent data loss.

Fourth, add PDF export for task reports and completed work summaries. Use WeasyPrint in Django, it's straightforward.

Fifth, add at least backend API tests using pytest-django. Right now every change to `views.py` or `models.py` is a blind gamble. The task status flow and RBAC permissions are the highest-risk areas.

**On infrastructure:** since you're on an M1 with 8GB RAM, your local setup is tight for running Postgres + Django + Next.js + Redis simultaneously. For staging/prod, Neon (serverless Postgres) + Railway (Django) + Vercel (Next.js) is a zero-ops stack you can stand up in an afternoon and costs near-zero until you have real traffic.

**What's actually good already:** the RBAC design is solid, the task messaging foundation is clean, and the codebase is now focused on a single use case. The foundation is production-quality — it just needs the operational layer around it.