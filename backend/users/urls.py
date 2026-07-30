"""
URL configuration for users app.

All routes are prefixed with /api/ in the main urls.py.
"""
from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from . import views
from .auth_views import CustomTokenObtainPairView, LogoutView

urlpatterns = [
    # =========================================================================
    # Authentication
    # =========================================================================
    path('token/', CustomTokenObtainPairView.as_view(), name='token-obtain'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token-refresh'),
    path('logout/', LogoutView.as_view(), name='logout'),
    
    # =========================================================================
    # User Management
    # =========================================================================
    path('register/', views.RegisterView.as_view(), name='register'),
    path('me/', views.CurrentUserView.as_view(), name='current-user'),
    path('change-password/', views.ChangePasswordView.as_view(), name='change-password'),
    path('avatar/', views.AvatarUploadView.as_view(), name='avatar-upload'),
    path('users/', views.UserListView.as_view(), name='user-list'),
    path('users/<int:pk>/delete/', views.DeleteUserView.as_view(), name='user-delete'),
    path('employees/', views.EmployeeListView.as_view(), name='employee-list'),
    path('employees/pending/', views.PendingEmployeeListView.as_view(), name='pending-employee-list'),
    path('employees/create/', views.CreateEmployeeView.as_view(), name='create-employee'),
    path('employees/<int:pk>/approve/', views.ApproveEmployeeView.as_view(), name='approve-employee'),
    path('employees/<int:pk>/reject/', views.RejectEmployeeView.as_view(), name='reject-employee'),
    
    # =========================================================================
    # Password Reset
    # =========================================================================
    path('password-reset-request/', views.PasswordResetRequestView.as_view(), name='password-reset-request'),
    path('password-reset-confirm/', views.PasswordResetConfirmView.as_view(), name='password-reset-confirm'),
    
    # =========================================================================
    # Task Management - Boss
    # =========================================================================
    # Create task
    path('tasks/create/', views.TaskCreateView.as_view(), name='task-create'),
    # List tasks created by boss
    path('tasks/created/', views.BossTaskListView.as_view(), name='boss-task-list'),
    # Boss dashboard stats
    path('tasks/dashboard/boss/', views.BossTaskDashboardView.as_view(), name='boss-dashboard'),
    # Task detail, update, delete
    path('tasks/<int:pk>/', views.TaskDetailView.as_view(), name='task-detail'),
    
    # =========================================================================
    # Task Management - Employee
    # =========================================================================
    # List tasks assigned to employee
    path('tasks/assigned/', views.EmployeeTaskListView.as_view(), name='employee-task-list'),
    # Employee dashboard stats
    path('tasks/dashboard/employee/', views.EmployeeTaskDashboardView.as_view(), name='employee-dashboard'),
    # Update task status
    path('tasks/<int:pk>/update/', views.EmployeeTaskUpdateView.as_view(), name='task-update'),
    # Submit task
    path('tasks/<int:pk>/submit/', views.TaskSubmitView.as_view(), name='task-submit'),
    
    # =========================================================================
    # File Management
    # =========================================================================
    # List files for a task
    path('tasks/<int:task_id>/files/', views.TaskFileListView.as_view(), name='task-file-list'),
    # Upload files to a task
    path('tasks/<int:task_id>/files/upload/', views.TaskFileUploadView.as_view(), name='task-file-upload'),
    # Delete a file
    path('files/<int:file_id>/delete/', views.TaskFileDeleteView.as_view(), name='task-file-delete'),
    
    # =========================================================================
    # Admin/Debug
    # =========================================================================
    path('tasks/all/', views.AllTasksListView.as_view(), name='all-tasks'),
    
    # =========================================================================
    # Messaging
    # =========================================================================
    path('messages/', views.MessageListCreateView.as_view(), name='message-list-create'),
    path('messages/mark-read/', views.MessageMarkReadView.as_view(), name='message-mark-read'),
    path('messages/conversations/', views.ConversationListView.as_view(), name='conversation-list'),
    path('messages/unread-count/', views.UnreadMessageCountView.as_view(), name='unread-count'),
]