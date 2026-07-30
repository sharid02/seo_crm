"""
Custom authentication views with rate limiting, approval checks, and token blacklisting.
"""
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework.throttling import AnonRateThrottle
from rest_framework.response import Response
from rest_framework import status, permissions
from rest_framework.views import APIView
from django.contrib.auth import get_user_model

User = get_user_model()


class LoginRateThrottle(AnonRateThrottle):
    """Rate limiting for login attempts: 5 per minute."""
    rate = '5/minute'


class CustomTokenObtainPairView(TokenObtainPairView):
    """
    Custom login view with rate limiting and employee approval check.
    
    POST /api/token/
    
    Limits login attempts to 5 per minute per IP address.
    Rejects login for unapproved employee accounts.
    Boss accounts bypass approval and can log in immediately.
    """
    throttle_classes = [LoginRateThrottle]
    
    def post(self, request, *args, **kwargs):
        """Override post to check employee approval status before issuing tokens.
        
        Boss accounts are always approved and can log in immediately.
        Only employee accounts require boss approval.
        """
        username = request.data.get('username')
        
        if username:
            try:
                user = User.objects.get(username=username)
                # Block login for unapproved employees only
                # Boss accounts bypass approval — they are trusted by definition
                if user.is_employee and not user.is_approved:
                    return Response(
                        {
                            'detail': 'Your account is pending approval from a manager. Please wait for approval before logging in.'
                        },
                        status=status.HTTP_403_FORBIDDEN
                    )
            except User.DoesNotExist:
                pass  # Let the parent handle invalid credentials
        
        return super().post(request, *args, **kwargs)


class LogoutView(APIView):
    """
    Logout view that blacklists the refresh token.
    
    POST /api/logout/
    
    Requires the refresh token in the request body.
    Blacklists the refresh token to prevent future use.
    The access token will expire naturally (15 minutes).
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        """Blacklist the refresh token to invalidate the session."""
        refresh_token = request.data.get('refresh')
        
        if not refresh_token:
            return Response(
                {'error': 'Refresh token is required.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            token = RefreshToken(refresh_token)
            token.blacklist()
            return Response(
                {'message': 'Logged out successfully.'},
                status=status.HTTP_200_OK
            )
        except TokenError:
            return Response(
                {'error': 'Invalid or expired refresh token.'},
                status=status.HTTP_400_BAD_REQUEST
            )
