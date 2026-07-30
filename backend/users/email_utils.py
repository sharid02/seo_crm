"""
Email utilities for User Management System.

Handles sending notifications for task events and password resets.
"""
from django.core.mail import send_mail
from django.conf import settings
from django.template.loader import render_to_string
from django.utils.html import strip_tags


def _send_html_email(subject, template_name, context, recipient_list):
    """Render and send an HTML email, skipping empty recipient addresses."""
    recipients = list(dict.fromkeys(email for email in recipient_list if email))
    if not recipients:
        return 0

    html_message = render_to_string(template_name, context)
    plain_message = strip_tags(html_message)

    return send_mail(
        subject=subject,
        message=plain_message,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=recipients,
        html_message=html_message,
        fail_silently=True,
    )


def send_task_assigned_email(task):
    """
    Send email notification when a task is assigned to an employee.
    
    Args:
        task: Task instance that was assigned
    """
    subject = f'New Task Assigned: {task.title}'
    
    context = {
        'task': task,
        'employee': task.assigned_to,
        'boss': task.created_by,
        'frontend_url': settings.FRONTEND_URL,
    }

    return _send_html_email(
        subject=subject,
        template_name='emails/task_assigned.html',
        context=context,
        recipient_list=[task.assigned_to.email],
    )


def send_task_submitted_email(task):
    """
    Send email notification when an employee submits a task.
    
    Args:
        task: Task instance that was submitted
    """
    subject = f'Task Submitted: {task.title}'
    
    context = {
        'task': task,
        'employee': task.assigned_to,
        'boss': task.created_by,
        'frontend_url': settings.FRONTEND_URL,
    }

    return _send_html_email(
        subject=subject,
        template_name='emails/task_submitted.html',
        context=context,
        recipient_list=[task.created_by.email],
    )


def send_task_completed_email(task):
    """
    Send email notification when a task is marked as completed.
    
    Args:
        task: Task instance that was completed
    """
    subject = f'Task Completed: {task.title}'
    
    context = {
        'task': task,
        'employee': task.assigned_to,
        'boss': task.created_by,
        'frontend_url': settings.FRONTEND_URL,
    }

    return _send_html_email(
        subject=subject,
        template_name='emails/task_completed.html',
        context=context,
        recipient_list=[task.assigned_to.email],
    )


def send_password_reset_email(user, reset_token):
    """
    Send password reset email with reset link.
    
    Args:
        user: User instance requesting password reset
        reset_token: Password reset token
    """
    subject = 'Password Reset Request'
    reset_url = f"{settings.FRONTEND_URL}/reset-password?token={reset_token}&email={user.email}"
    
    html_message = render_to_string('emails/password_reset.html', {
        'user': user,
        'reset_url': reset_url,
        'frontend_url': settings.FRONTEND_URL,
    })
    
    plain_message = strip_tags(html_message)
    plain_message += f"\n\nReset your password here: {reset_url}"
    
    send_mail(
        subject=subject,
        message=plain_message,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[user.email],
        html_message=html_message,
        fail_silently=True,
    )
