"""
API Views for User and Task management with role-based access control.
"""
from rest_framework import generics, permissions, status
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.throttling import AnonRateThrottle, UserRateThrottle
from django.contrib.auth import get_user_model
from django.contrib.auth.tokens import PasswordResetTokenGenerator
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.utils.encoding import force_bytes, force_str
from django.db.models import Q, Count
from django.utils import timezone
from django.shortcuts import get_object_or_404

from .models import Task, TaskFile, Message
from .serializers import (
    UserSerializer, UserListSerializer, CreateEmployeeSerializer, TaskSerializer,
    TaskCreateSerializer, TaskUpdateSerializer, TaskDetailUpdateSerializer, TaskSubmitSerializer,
    TaskFileSerializer, PasswordResetRequestSerializer, PasswordResetConfirmSerializer,
    MessageSerializer, ConversationSerializer
)
from .email_utils import (
    send_task_assigned_email, send_task_submitted_email,
    send_task_completed_email, send_password_reset_email
)

User = get_user_model()


# Token generator for password reset
token_generator = PasswordResetTokenGenerator()


# ============================================================================
# Rate Limiting Classes
# ============================================================================

class LoginRateThrottle(AnonRateThrottle):
    """Rate limiting for login attempts."""
    rate = '5/minute'


class RegisterRateThrottle(AnonRateThrottle):
    """Rate limiting for registration attempts."""
    rate = '3/hour'


class PasswordResetRateThrottle(AnonRateThrottle):
    """Rate limiting for password reset requests."""
    rate = '3/hour'


class TaskCreateRateThrottle(UserRateThrottle):
    """Rate limiting for task creation."""
    rate = '30/minute'


class FileUploadRateThrottle(UserRateThrottle):
    """Rate limiting for file uploads."""
    rate = '20/minute'


# ============================================================================
# Permission Classes
# ============================================================================

class IsBoss(permissions.BasePermission):
    """Permission class that allows access only to boss users."""
    
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.is_boss


class IsEmployee(permissions.BasePermission):
    """Permission class that allows access only to employee users."""
    
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.is_employee


class IsTaskAssignee(permissions.BasePermission):
    """Permission class that allows access only to the task assignee."""
    
    def has_object_permission(self, request, view, obj: Task):
        return obj.assigned_to == request.user


class IsTaskCreator(permissions.BasePermission):
    """Permission class that allows access only to the task creator."""
    
    def has_object_permission(self, request, view, obj: Task):
        return obj.created_by == request.user


# ============================================================================
# User Views
# ============================================================================

class RegisterView(generics.CreateAPIView):
    """
    Register a new user.
    
    POST /api/register/
    
    Public registration creates an employee account pending approval.
    The account must be approved by a Boss before the employee can log in.
    Boss accounts must be created by an existing Boss or via Django admin.
    """
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.AllowAny]
    throttle_classes = [RegisterRateThrottle]
    
    def create(self, request, *args, **kwargs):
        """Override create to force role='employee' and is_approved=False."""
        data = request.data.copy()
        # Force role to employee — public registration cannot create bosses
        data['role'] = 'employee'
        # New employee accounts require boss approval
        data['is_approved'] = False
        
        serializer = self.get_serializer(data=data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        headers = self.get_success_headers(serializer.data)
        return Response(
            {
                'message': 'Registration successful! Your account is pending approval from a manager. You will be notified once approved.',
                'user': serializer.data
            },
            status=status.HTTP_201_CREATED,
            headers=headers
        )


class UserListView(generics.ListAPIView):
    """
    List all users except the current user.
    
    GET /api/users/
    
    Bosses see all employees.
    Employees see all other employees.
    """
    serializer_class = UserListSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        """Return all users except the current user."""
        return User.objects.exclude(id=self.request.user.id)


class EmployeeListView(generics.ListAPIView):
    """
    List all employees (for boss task assignment).
    
    GET /api/employees/
    
    Only accessible by bosses.
    """
    serializer_class = UserListSerializer
    permission_classes = [IsBoss]
    queryset = User.objects.filter(role='employee')


class CreateEmployeeView(generics.CreateAPIView):
    """
    Create a new employee account (Boss only).
    
    POST /api/employees/create/
    
    Bosses can create employee accounts directly (pre-approved).
    The new employee will receive a default password and can change it later.
    """
    serializer_class = CreateEmployeeSerializer
    permission_classes = [IsBoss]
    throttle_classes = [TaskCreateRateThrottle]
    
    def create(self, request, *args, **kwargs):
        """Override create to ensure role is always employee and pre-approved."""
        data = request.data.copy()
        data['role'] = 'employee'
        data['is_approved'] = True  # Boss-created employee accounts are pre-approved
        
        serializer = self.get_serializer(data=data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        headers = self.get_success_headers(serializer.data)
        return Response(
            {
                'message': 'Employee account created successfully.',
                'user': serializer.data
            },
            status=status.HTTP_201_CREATED,
            headers=headers
        )


class ApproveEmployeeView(APIView):
    """
    Approve a pending employee account (Boss only).
    
    POST /api/employees/<id>/approve/
    
    Bosses can approve employee accounts that registered through public signup.
    Once approved, the employee can log in.
    """
    permission_classes = [IsBoss]
    
    def post(self, request, pk: int):
        """Approve an employee account."""
        try:
            employee = User.objects.get(pk=pk, role='employee')
        except User.DoesNotExist:
            return Response(
                {'error': 'Employee not found.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        if employee.is_approved:
            return Response(
                {'message': 'Employee is already approved.'},
                status=status.HTTP_200_OK
            )
        
        employee.is_approved = True
        employee.save(update_fields=['is_approved'])
        
        return Response(
            {
                'message': f"Employee '{employee.username}' has been approved successfully.",
                'user': UserListSerializer(employee, context={'request': request}).data
            },
            status=status.HTTP_200_OK
        )


class RejectEmployeeView(APIView):
    """
    Reject/delete a pending employee account (Boss only).
    
    POST /api/employees/<id>/reject/
    
    Bosses can reject and delete employee accounts that haven't been approved yet.
    """
    permission_classes = [IsBoss]
    
    def post(self, request, pk: int):
        """Reject and delete an unapproved employee account."""
        try:
            employee = User.objects.get(pk=pk, role='employee', is_approved=False)
        except User.DoesNotExist:
            return Response(
                {'error': 'Pending employee not found.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        username = employee.username
        employee.delete()
        
        return Response(
            {'message': f"Employee '{username}' has been rejected and removed."},
            status=status.HTTP_200_OK
        )


class PendingEmployeeListView(generics.ListAPIView):
    """
    List all pending (unapproved) employee accounts (Boss only).
    
    GET /api/employees/pending/
    
    Returns employees who registered but are awaiting approval.
    """
    serializer_class = UserListSerializer
    permission_classes = [IsBoss]
    
    def get_queryset(self):
        """Return unapproved employee accounts."""
        return User.objects.filter(role='employee', is_approved=False)


class DeleteUserView(APIView):
    """
    Delete a user account (Boss only).
    
    DELETE /api/users/<id>/delete/
    
    Bosses can delete employee accounts. Cannot delete other bosses or self.
    """
    permission_classes = [IsBoss]
    
    def delete(self, request, pk: int):
        """Delete a user account."""
        # Prevent self-deletion
        if pk == request.user.id:
            return Response(
                {'error': 'You cannot delete your own account.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            user = User.objects.get(pk=pk)
        except User.DoesNotExist:
            return Response(
                {'error': 'User not found.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Prevent deleting other bosses
        if user.is_boss:
            return Response(
                {'error': 'Cannot delete another boss account.'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        username = user.username
        user.delete()
        
        return Response(
            {'message': f"User '{username}' has been deleted successfully."},
            status=status.HTTP_200_OK
        )


class CurrentUserView(APIView):
    """
    Get or update the currently logged-in user's details.
    
    GET /api/me/ - Get current user info
    PATCH /api/me/ - Update user profile
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        """Get current user details."""
        serializer = UserSerializer(request.user, context={'request': request})
        return Response(serializer.data)
    
    def patch(self, request):
        """Update user profile."""
        # Only allow updating certain fields
        allowed_fields = ['first_name', 'last_name', 'email']
        data = {k: v for k, v in request.data.items() if k in allowed_fields}
        
        serializer = UserSerializer(request.user, data=data, partial=True, context={'request': request})
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ChangePasswordView(APIView):
    """
    Change the current user's password.
    
    POST /api/change-password/
    
    Requires old_password and new_password.
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        """Change password."""
        old_password = request.data.get('old_password')
        new_password = request.data.get('new_password')
        
        if not old_password or not new_password:
            return Response(
                {'error': 'Both old_password and new_password are required.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Verify old password
        if not request.user.check_password(old_password):
            return Response(
                {'error': 'Current password is incorrect.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Validate new password
        from django.contrib.auth.password_validation import validate_password
        from django.core.exceptions import ValidationError as DjangoValidationError
        
        try:
            validate_password(new_password, request.user)
        except DjangoValidationError as e:
            return Response(
                {'error': list(e.messages)},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Set new password
        request.user.set_password(new_password)
        request.user.save()
        
        return Response(
            {'message': 'Password changed successfully. Please log in again.'},
            status=status.HTTP_200_OK
        )


class AvatarUploadView(APIView):
    """
    Upload or update user avatar.
    
    POST /api/avatar/
    
    Upload a profile picture (max 2MB, jpg/png/gif).
    """
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]
    throttle_classes = [FileUploadRateThrottle]
    
    def post(self, request):
        """Upload avatar."""
        if 'avatar' not in request.FILES:
            return Response(
                {'error': 'No avatar file provided.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        avatar = request.FILES['avatar']
        
        # Validate file size (max 2MB)
        if avatar.size > 2 * 1024 * 1024:
            return Response(
                {'error': 'Avatar file size must be less than 2MB.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Validate file type
        allowed_types = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
        if avatar.content_type not in allowed_types:
            return Response(
                {'error': 'Avatar must be an image file (jpg, png, gif, webp).'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Delete old avatar if exists
        if request.user.avatar:
            request.user.avatar.delete(save=False)
        
        # Save new avatar
        request.user.avatar = avatar
        request.user.save()
        
        serializer = UserSerializer(request.user, context={'request': request})
        return Response(serializer.data, status=status.HTTP_200_OK)
    
    def delete(self, request):
        """Remove avatar."""
        if request.user.avatar:
            request.user.avatar.delete(save=False)
            request.user.avatar = None
            request.user.save()
        
        return Response(
            {'message': 'Avatar removed successfully.'},
            status=status.HTTP_200_OK
        )


class PasswordResetRequestView(APIView):
    """
    Request a password reset email.
    
    POST /api/password-reset-request/
    
    Sends a password reset email with a secure token.
    """
    permission_classes = [permissions.AllowAny]
    throttle_classes = [PasswordResetRateThrottle]
    
    def post(self, request):
        serializer = PasswordResetRequestSerializer(data=request.data)
        if serializer.is_valid():
            email = serializer.validated_data['email']
            try:
                user = User.objects.get(email=email)
                # Generate reset token
                token = token_generator.make_token(user)
                # Send email
                send_password_reset_email(user, token)
                return Response(
                    {'message': 'Password reset email sent. Please check your inbox.'},
                    status=status.HTTP_200_OK
                )
            except User.DoesNotExist:
                # Return same message for security (don't reveal if email exists)
                return Response(
                    {'message': 'Password reset email sent. Please check your inbox.'},
                    status=status.HTTP_200_OK
                )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class PasswordResetConfirmView(APIView):
    """
    Confirm password reset with token.
    
    POST /api/password-reset-confirm/
    
    Validates the token and sets the new password.
    """
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        serializer = PasswordResetConfirmSerializer(data=request.data)
        if serializer.is_valid():
            email = serializer.validated_data['email']
            token = serializer.validated_data['token']
            new_password = serializer.validated_data['new_password']
            
            try:
                user = User.objects.get(email=email)
                # Validate token
                if not token_generator.check_token(user, token):
                    return Response(
                        {'error': 'Invalid or expired token. Please request a new password reset.'},
                        status=status.HTTP_400_BAD_REQUEST
                    )
                
                # Set new password
                user.set_password(new_password)
                user.save()
                
                return Response(
                    {'message': 'Password reset successful. You can now log in with your new password.'},
                    status=status.HTTP_200_OK
                )
            except User.DoesNotExist:
                return Response(
                    {'error': 'Invalid request.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ============================================================================
# Task Views - Boss
# ============================================================================

class TaskCreateView(generics.CreateAPIView):
    """
    Create a new task (Boss only).
    
    POST /api/tasks/create/
    
    Bosses can create tasks and assign them to employees.
    Supports multiple file uploads.
    Sends email notification to the assigned employee.
    """
    serializer_class = TaskCreateSerializer
    permission_classes = [IsBoss]
    throttle_classes = [TaskCreateRateThrottle]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    
    def perform_create(self, serializer):
        """Set the created_by field to current user and send email."""
        task = serializer.save(created_by=self.request.user)
        # Send email notification to employee
        send_task_assigned_email(task)
        return task


class BossTaskListView(generics.ListAPIView):
    """
    List all tasks created by the boss.
    
    GET /api/tasks/created/
    
    Bosses see all tasks they've created with employee details.
    """
    serializer_class = TaskSerializer
    permission_classes = [IsBoss]
    
    def get_queryset(self):
        """Return tasks created by the current boss."""
        return Task.objects.filter(created_by=self.request.user).select_related(
            'assigned_to', 'created_by'
        )


class BossTaskDashboardView(APIView):
    """
    Dashboard stats for boss.
    
    GET /api/tasks/dashboard/boss/
    
    Returns statistics about tasks and employees.
    """
    permission_classes = [IsBoss]
    
    def get(self, request):
        """Return dashboard statistics for boss."""
        boss = request.user
        
        # Task statistics
        tasks = Task.objects.filter(created_by=boss)
        total_tasks = tasks.count()
        pending_tasks = tasks.filter(status='pending').count()
        in_progress_tasks = tasks.filter(status='in_progress').count()
        submitted_tasks = tasks.filter(status='submitted').count()
        completed_tasks = tasks.filter(status='completed').count()
        
        # Employee statistics
        employees = User.objects.filter(role='employee').annotate(
            task_count=Count('assigned_tasks'),
            completed_count=Count('assigned_tasks', filter=Q(assigned_tasks__status='completed')),
            pending_count=Count('assigned_tasks', filter=Q(assigned_tasks__status='pending')),
            in_progress_count=Count('assigned_tasks', filter=Q(assigned_tasks__status='in_progress')),
        )
        
        employee_data = []
        for emp in employees:
            employee_data.append({
                'id': emp.id,
                'username': emp.username,
                'full_name': f"{emp.first_name} {emp.last_name}".strip() or emp.username,
                'task_count': emp.task_count,
                'completed': emp.completed_count,
                'pending': emp.pending_count,
                'in_progress': emp.in_progress_count,
            })
        
        # Recent submissions
        recent_submissions = Task.objects.filter(
            created_by=boss,
            status='submitted'
        ).select_related('assigned_to').order_by('-submitted_at')[:5]
        
        submissions_data = TaskSerializer(recent_submissions, many=True, context={'request': request}).data
        
        return Response({
            'stats': {
                'total_tasks': total_tasks,
                'pending': pending_tasks,
                'in_progress': in_progress_tasks,
                'submitted': submitted_tasks,
                'completed': completed_tasks,
            },
            'employees': employee_data,
            'recent_submissions': submissions_data,
        })


class TaskDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    Retrieve, update or delete a task (Boss only for update/delete).
    
    GET /api/tasks/<id>/
    PUT /api/tasks/<id>/
    DELETE /api/tasks/<id>/
    
    Bosses can view/update/delete tasks they created.
    Sends email notification when task is marked as completed.
    """
    permission_classes = [IsBoss]
    lookup_field = 'pk'
    
    def get_serializer_class(self):
        """Use different serializers for read vs write operations."""
        if self.request.method in ['PUT', 'PATCH']:
            return TaskDetailUpdateSerializer
        return TaskSerializer
    
    def get_queryset(self):
        """Return tasks created by the current boss."""
        return Task.objects.filter(created_by=self.request.user)
    
    def perform_update(self, serializer):
        """Allow updating task details by boss and send email on completion."""
        old_status = self.get_object().status
        task = serializer.save()
        
        # Send email if task was marked as completed
        if old_status != 'completed' and task.status == 'completed':
            send_task_completed_email(task)
        
        return task


# ============================================================================
# Task Views - Employee
# ============================================================================

class EmployeeTaskListView(generics.ListAPIView):
    """
    List tasks assigned to the current employee.
    
    GET /api/tasks/assigned/
    
    Employees see only their assigned tasks.
    """
    serializer_class = TaskSerializer
    permission_classes = [IsEmployee]
    
    def get_queryset(self):
        """Return tasks assigned to the current employee."""
        return Task.objects.filter(
            assigned_to=self.request.user
        ).select_related('created_by')


class EmployeeTaskDashboardView(APIView):
    """
    Dashboard stats for employee.
    
    GET /api/tasks/dashboard/employee/
    
    Returns statistics about employee's tasks.
    """
    permission_classes = [IsEmployee]
    
    def get(self, request):
        """Return dashboard statistics for employee."""
        employee = request.user
        
        tasks = Task.objects.filter(assigned_to=employee)
        total_tasks = tasks.count()
        pending_tasks = tasks.filter(status='pending').count()
        in_progress_tasks = tasks.filter(status='in_progress').count()
        submitted_tasks = tasks.filter(status='submitted').count()
        completed_tasks = tasks.filter(status='completed').count()
        
        # Overdue tasks
        overdue_tasks = tasks.filter(
            due_date__lt=timezone.now()
        ).exclude(status__in=['completed', 'submitted']).count()
        
        # Recent tasks
        recent_tasks = tasks.order_by('-created_at')[:5]
        recent_data = TaskSerializer(recent_tasks, many=True, context={'request': request}).data
        
        return Response({
            'stats': {
                'total_tasks': total_tasks,
                'pending': pending_tasks,
                'in_progress': in_progress_tasks,
                'submitted': submitted_tasks,
                'completed': completed_tasks,
                'overdue': overdue_tasks,
            },
            'recent_tasks': recent_data,
        })


class EmployeeTaskUpdateView(APIView):
    """
    Update task status and submit (Employee only).
    
    PUT /api/tasks/<id>/update/
    
    Employees can:
    - Change status from pending -> in_progress
    - Submit task (in_progress -> submitted) with notes
    Sends email notification when task is submitted.
    """
    permission_classes = [permissions.IsAuthenticated, IsTaskAssignee]
    
    def get_object(self, pk: int) -> Task:
        """Get task and check permissions."""
        try:
            task = Task.objects.get(pk=pk)
        except Task.DoesNotExist:
            raise PermissionDenied('Task not found.')
        
        # Check if user is assignee
        if task.assigned_to != self.request.user:
            raise PermissionDenied('You can only update tasks assigned to you.')
        
        self.check_object_permissions(self.request, task)
        return task
    
    def put(self, request, pk: int):
        """Update task status and send email on submission."""
        task = self.get_object(pk)
        old_status = task.status
        serializer = TaskUpdateSerializer(task, data=request.data, partial=True)
        
        if serializer.is_valid():
            # Handle submission
            if request.data.get('status') == 'submitted':
                notes = request.data.get('submission_notes', '')
                task.submit(notes)
                # Send email notification to boss
                send_task_submitted_email(task)
                return Response(TaskSerializer(task, context={'request': request}).data)
            
            serializer.save()
            return Response(TaskSerializer(task, context={'request': request}).data)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class TaskSubmitView(APIView):
    """
    Submit a completed task with file uploads (Employee only).
    
    POST /api/tasks/<id>/submit/
    
    Quick endpoint for task submission with notes and file uploads.
    Sends email notification to boss.
    """
    permission_classes = [permissions.IsAuthenticated, IsTaskAssignee]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    throttle_classes = [FileUploadRateThrottle]
    
    def get_object(self, pk: int) -> Task:
        """Get task and check permissions."""
        try:
            task = Task.objects.get(pk=pk)
        except Task.DoesNotExist:
            raise PermissionDenied('Task not found.')
        
        if task.assigned_to != self.request.user:
            raise PermissionDenied('You can only submit tasks assigned to you.')
        
        self.check_object_permissions(self.request, task)
        return task
    
    def post(self, request, pk: int):
        """Submit the task with optional file uploads."""
        task = self.get_object(pk)
        
        # Only allow submission from in_progress status
        if task.status != 'in_progress':
            return Response(
                {'error': f'Cannot submit task with status: {task.status}. Must be in_progress.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Validate with serializer
        serializer = TaskSubmitSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        notes = serializer.validated_data.get('submission_notes', '')
        files = request.FILES.getlist('files') if 'files' in request.FILES else []
        
        # Submit the task
        task.submit(notes)
        
        # Handle file uploads
        for file in files:
            TaskFile.objects.create(
                task=task,
                file=file,
                uploaded_by=request.user,
                is_submission_file=True
            )
        
        # Send email notification to boss
        send_task_submitted_email(task)
        
        return Response(TaskSerializer(task, context={'request': request}).data)


# ============================================================================
# File Management Views
# ============================================================================

class TaskFileListView(generics.ListAPIView):
    """
    List all files for a specific task.
    
    GET /api/tasks/<task_id>/files/
    
    Accessible by both boss (creator) and employee (assignee).
    """
    serializer_class = TaskFileSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        """Return files for tasks the user has access to."""
        task_id = self.kwargs.get('task_id')
        user = self.request.user
        
        # Check if user has access to this task
        try:
            task = Task.objects.get(pk=task_id)
            if task.created_by != user and task.assigned_to != user:
                return TaskFile.objects.none()
        except Task.DoesNotExist:
            return TaskFile.objects.none()
        
        return TaskFile.objects.filter(task_id=task_id)


class TaskFileUploadView(APIView):
    """
    Upload additional files to an existing task.
    
    POST /api/tasks/<task_id>/files/upload/
    
    Boss can upload files to their created tasks.
    Employee can upload files to their assigned tasks (only when submitting).
    """
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]
    throttle_classes = [FileUploadRateThrottle]
    
    def post(self, request, task_id: int):
        """Upload files to a task."""
        task = get_object_or_404(Task, pk=task_id)
        user = request.user
        
        # Check permissions
        is_creator = task.created_by == user
        is_assignee = task.assigned_to == user
        
        if not is_creator and not is_assignee:
            return Response(
                {'error': 'You do not have permission to upload files to this task.'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        # Get uploaded files
        files = request.FILES.getlist('files')
        if not files:
            return Response(
                {'error': 'No files provided.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Validate file count and size
        if len(files) > 5:
            return Response(
                {'error': 'Maximum 5 files allowed per upload.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        for file in files:
            if file.size > 10 * 1024 * 1024:  # 10 MB
                return Response(
                    {'error': f'File {file.name} exceeds 10MB limit.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
        
        # Create TaskFile objects
        created_files = []
        for file in files:
            task_file = TaskFile.objects.create(
                task=task,
                file=file,
                uploaded_by=user,
                is_submission_file=is_assignee  # True if uploaded by employee
            )
            created_files.append(task_file)
        
        serializer = TaskFileSerializer(created_files, many=True, context={'request': request})
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class TaskFileDeleteView(APIView):
    """
    Delete a file from a task.
    
    DELETE /api/files/<file_id>/delete/
    
    Only the uploader can delete their own files.
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def delete(self, request, file_id: int):
        """Delete a file."""
        try:
            task_file = TaskFile.objects.get(pk=file_id)
        except TaskFile.DoesNotExist:
            return Response(
                {'error': 'File not found.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Only uploader can delete
        if task_file.uploaded_by != request.user:
            return Response(
                {'error': 'You can only delete files you uploaded.'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        # Delete the file
        task_file.file.delete()  # Delete from storage
        task_file.delete()  # Delete from database
        
        return Response(
            {'message': 'File deleted successfully.'},
            status=status.HTTP_200_OK
        )


# ============================================================================
# All Tasks View (for debugging/admin)
# ============================================================================

class AllTasksListView(generics.ListAPIView):
    """
    List all tasks in the system (Admin/Staff only).
    
    GET /api/tasks/all/
    """
    serializer_class = TaskSerializer
    permission_classes = [permissions.IsAdminUser]
    queryset = Task.objects.all()


# ============================================================================
# Messaging Views
# ============================================================================

class MessageListCreateView(generics.ListCreateAPIView):
    """
    List messages in a conversation or send a new message.
    
    GET /api/messages/?user_id=<id> — List messages with specific user
    POST /api/messages/ — Send a new message
    
    Supports text messages and file attachments.
    """
    serializer_class = MessageSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    throttle_classes = [TaskCreateRateThrottle]
    
    def get_queryset(self):
        """Return messages between current user and the specified user."""
        user = self.request.user
        other_user_id = self.request.query_params.get('user_id')
        
        if other_user_id:
            return Message.objects.filter(
                (Q(sender=user) & Q(receiver_id=other_user_id)) |
                (Q(sender_id=other_user_id) & Q(receiver=user))
            ).select_related('sender', 'receiver').order_by('created_at')
        
        # Return all messages involving the current user
        return Message.objects.filter(
            Q(sender=user) | Q(receiver=user)
        ).select_related('sender', 'receiver').order_by('-created_at')
    
    # create is handled in MessageSerializer.create() which gets sender from request context


class MessageMarkReadView(APIView):
    """
    Mark messages as read.
    
    POST /api/messages/mark-read/
    
    Body: { "sender_id": <id> } — marks all messages from sender as read
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        """Mark all messages from a specific sender as read."""
        sender_id = request.data.get('sender_id')
        
        if not sender_id:
            return Response(
                {'error': 'sender_id is required.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        from django.utils import timezone
        count = Message.objects.filter(
            sender_id=sender_id,
            receiver=request.user,
            is_read=False
        ).update(is_read=True, read_at=timezone.now())
        
        return Response(
            {'message': f'Marked {count} messages as read.'},
            status=status.HTTP_200_OK
        )


class ConversationListView(APIView):
    """
    List all conversations for the current user.
    
    GET /api/messages/conversations/
    
    Returns a list of users the current user has chatted with,
    including unread count and last message preview.
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        """Return conversation list."""
        user = request.user
        
        # Get all users the current user has exchanged messages with
        sent_to = Message.objects.filter(sender=user).values_list('receiver', flat=True).distinct()
        received_from = Message.objects.filter(receiver=user).values_list('sender', flat=True).distinct()
        
        conversation_user_ids = set(sent_to) | set(received_from)
        
        conversations = []
        for other_user_id in conversation_user_ids:
            try:
                other_user = User.objects.get(id=other_user_id)
            except User.DoesNotExist:
                continue
            
            # Count unread messages from this user
            unread_count = Message.objects.filter(
                sender=other_user,
                receiver=user,
                is_read=False
            ).count()
            
            # Get last message
            last_msg = Message.objects.filter(
                (Q(sender=user) & Q(receiver=other_user)) |
                (Q(sender=other_user) & Q(receiver=user))
            ).order_by('-created_at').first()
            
            conversations.append({
                'user': UserListSerializer(other_user, context={'request': request}).data,
                'unread_count': unread_count,
                'last_message': last_msg.content[:100] if last_msg and last_msg.content else '[File]',
                'last_message_time': last_msg.created_at if last_msg else None,
            })
        
        # Sort by most recent message
        conversations.sort(key=lambda x: x['last_message_time'] or timezone.datetime.min, reverse=True)
        
        return Response(conversations)


class UnreadMessageCountView(APIView):
    """
    Get total unread message count.
    
    GET /api/messages/unread-count/
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        """Return total unread message count."""
        count = Message.objects.filter(
            receiver=request.user,
            is_read=False
        ).count()
        
        return Response({'unread_count': count})
