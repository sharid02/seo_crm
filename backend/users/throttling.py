"""
Custom throttle classes for rate limiting API endpoints.

These throttles protect against brute force attacks and API abuse while
allowing legitimate users normal access to the system.
"""
from rest_framework.throttling import AnonRateThrottle, UserRateThrottle


class LoginRateThrottle(AnonRateThrottle):
    """
    Throttle for login endpoints.
    
    Limits: 5 attempts per minute per IP address.
    
    This protects against brute force password attacks while allowing
    legitimate users a few attempts if they mistype their password.
    """
    scope = 'login'
    rate = '5/minute'


class RegisterRateThrottle(AnonRateThrottle):
    """
    Throttle for registration endpoints.
    
    Limits: 3 attempts per hour per IP address.
    
    This prevents spam account creation while allowing legitimate users
    to register. The stricter limit is necessary because registration
    creates new database records.
    """
    scope = 'register'
    rate = '3/hour'


class PasswordResetRateThrottle(AnonRateThrottle):
    """
    Throttle for password reset endpoints.
    
    Limits: 3 attempts per hour per IP address.
    
    This prevents abuse of the password reset functionality which could
    be used to spam users with reset emails.
    """
    scope = 'password_reset'
    rate = '3/hour'


class UserRateThrottle(UserRateThrottle):
    """
    Default throttle for authenticated API endpoints.
    
    Limits: 100 requests per minute per user.
    
    This provides generous limits for normal API usage while preventing
    abuse from compromised accounts or malicious authenticated users.
    """
    scope = 'user'
    rate = '100/minute'


class AnonUserRateThrottle(AnonRateThrottle):
    """
    Throttle for unauthenticated API endpoints (general).
    
    Limits: 60 requests per minute per IP address.
    
    This provides reasonable access for unauthenticated users while
    preventing scraping or enumeration attacks.
    """
    scope = 'anon'
    rate = '60/minute'
