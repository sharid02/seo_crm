"""
Requirements file for User Management Django Project
This file lists all the Python dependencies needed for the project.
"""

# Core Django Framework
DJANGO = "Django>=4.2.0,<5.0.0"

# Django REST Framework for API development
DRF = "djangorestframework>=3.14.0"

# JWT Authentication for REST Framework
DRF_SIMPLEJWT = "djangorestframework-simplejwt>=5.3.0"

# CORS Headers for handling cross-origin requests
CORS_HEADERS = "django-cors-headers>=4.0.0"

# Environment variable management
DECOUPLE = "python-decouple>=3.8"

# Database driver for PostgreSQL
PSYCOPG2 = "psycopg2-binary>=2.9.0"

# Alternative PostgreSQL driver (if psycopg2 has issues)
PSYCOPG3 = "psycopg3>=3.1.0"

# Development dependencies (optional)
DEV_DEPENDENCIES = [
    "pytest>=7.0.0",
    "pytest-django>=4.5.0",
    "black>=23.0.0",
    "flake8>=6.0.0",
    "isort>=5.12.0",
]

# Production dependencies (optional)
PROD_DEPENDENCIES = [
    "gunicorn>=21.0.0",
    "whitenoise>=6.4.0",
    "python-dotenv>=1.0.0",
]


def get_requirements():
    """Return a list of core requirements for the project."""
    return [
        DJANGO,
        DRF,
        DRF_SIMPLEJWT,
        CORS_HEADERS,
        DECOUPLE,
        PSYCOPG2,
    ]


def get_dev_requirements():
    """Return a list of development requirements."""
    return get_requirements() + DEV_DEPENDENCIES


def get_prod_requirements():
    """Return a list of production requirements."""
    return get_requirements() + PROD_DEPENDENCIES


if __name__ == "__main__":
    # Print requirements when run directly
    print("Core Requirements:")
    for req in get_requirements():
        print(f"  {req}")
    
    print("\nDevelopment Requirements:")
    for req in get_dev_requirements():
        print(f"  {req}")
    
    print("\nProduction Requirements:")
    for req in get_prod_requirements():
        print(f"  {req}")