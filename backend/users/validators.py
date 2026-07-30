"""
Custom validators for User Management System.
"""
import re
from django.core.exceptions import ValidationError
from django.utils.translation import gettext as _


class CustomPasswordValidator:
    """
    Custom password validator with enhanced security requirements.
    
    Requires:
    - At least 8 characters
    - At least one uppercase letter
    - At least one lowercase letter
    - At least one digit
    - At least one special character
    """
    
    def validate(self, password, user=None):
        if len(password) < 8:
            raise ValidationError(
                _("Password must be at least 8 characters long."),
                code='password_too_short',
            )
        
        if not re.findall('[A-Z]', password):
            raise ValidationError(
                _("Password must contain at least one uppercase letter."),
                code='password_no_upper',
            )
        
        if not re.findall('[a-z]', password):
            raise ValidationError(
                _("Password must contain at least one lowercase letter."),
                code='password_no_lower',
            )
        
        if not re.findall('[0-9]', password):
            raise ValidationError(
                _("Password must contain at least one digit."),
                code='password_no_digit',
            )
        
        if not re.findall('[^A-Za-z0-9]', password):
            raise ValidationError(
                _("Password must contain at least one special character (e.g., !@#$%)."),
                code='password_no_special',
            )
    
    def get_help_text(self):
        return _(
            "Your password must be at least 8 characters long and contain "
            "at least one uppercase letter, one lowercase letter, one digit, "
            "and one special character."
        )
