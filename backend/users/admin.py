"""
Django Admin configuration for the users app.

Registers the custom User model and all related models
for management through the Django Admin interface.
"""
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.utils.html import format_html

from .models import User, Task, TaskFile


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    """
    Custom User admin with role and approval status.
    
    Allows superusers to:
    - Create/edit users
    - Change roles (boss/employee)
    - Approve/reject employees
    - Reset passwords
    """
    list_display = [
        'username', 'email', 'first_name', 'last_name',
        'role', 'is_approved', 'is_staff', 'is_superuser', 'date_joined'
    ]
    list_filter = ['role', 'is_approved', 'is_staff', 'is_superuser', 'date_joined']
    search_fields = ['username', 'email', 'first_name', 'last_name']
    ordering = ['-date_joined']
    
    fieldsets = BaseUserAdmin.fieldsets + (
        ('Role & Approval', {
            'fields': ('role', 'is_approved', 'avatar'),
        }),
    )
    
    add_fieldsets = BaseUserAdmin.add_fieldsets + (
        ('Role & Approval', {
            'fields': ('role', 'is_approved'),
        }),
    )


@admin.register(Task)
class TaskAdmin(admin.ModelAdmin):
    """Task admin for viewing/managing tasks."""
    list_display = ['title', 'created_by', 'assigned_to', 'status', 'priority', 'created_at']
    list_filter = ['status', 'priority', 'created_at']
    search_fields = ['title', 'description']
    ordering = ['-created_at']


@admin.register(TaskFile)
class TaskFileAdmin(admin.ModelAdmin):
    """Task file admin."""
    list_display = ['filename', 'task', 'uploaded_by', 'is_submission_file', 'uploaded_at']
    list_filter = ['is_submission_file', 'file_type', 'uploaded_at']
    search_fields = ['filename', 'task__title']


