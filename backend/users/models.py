"""
User and Task models for the User Management System.
"""
import os
import uuid
from django.db import models
from django.contrib.auth.models import AbstractUser


def user_avatar_path(instance, filename):
    """
    Generate a unique file path for user avatar uploads.
    
    Args:
        instance: User instance
        filename: Original filename
    
    Returns:
        Path like: avatars/<user_id>/<uuid>_<filename>
    """
    ext = filename.split('.')[-1]
    filename = f"{uuid.uuid4()}.{ext}"
    return os.path.join('avatars', str(instance.id), filename)


def task_file_path(instance, filename):
    """
    Generate a unique file path for task uploads.
    
    Args:
        instance: TaskFile instance
        filename: Original filename
    
    Returns:
        Path like: tasks/<task_id>/<uuid>_<filename>
    """
    ext = filename.split('.')[-1]
    filename = f"{uuid.uuid4()}_{filename}"
    return os.path.join('tasks', str(instance.task.id), filename)


class User(AbstractUser):
    """
    Custom User model with role-based access control.
    
    Roles:
        - boss: Can create tasks, assign to employees, view all tasks
        - employee: Can view assigned tasks, submit/complete tasks
    """
    ROLE_CHOICES = [
        ('boss', 'Boss'),
        ('employee', 'Employee'),
    ]
    
    role = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES,
        default='employee',
        help_text='User role determining permissions in the system'
    )
    
    avatar = models.ImageField(
        upload_to=user_avatar_path,
        null=True,
        blank=True,
        help_text='Profile picture (max 2MB, jpg/png/gif)'
    )
    
    is_approved = models.BooleanField(
        default=False,
        help_text='Whether the employee account has been approved by a boss. Boss accounts are always approved.'
    )
    
    class Meta:
        db_table = 'users'
        verbose_name = 'User'
        verbose_name_plural = 'Users'
    
    def __str__(self) -> str:
        return f"{self.username} ({self.role})"
    
    @property
    def is_boss(self) -> bool:
        """Check if user has boss role."""
        return self.role == 'boss'
    
    @property
    def is_employee(self) -> bool:
        """Check if user has employee role."""
        return self.role == 'employee'
    
    @property
    def can_login(self) -> bool:
        """Check if user is allowed to log in. Bosses are always approved; employees need approval."""
        if self.is_boss:
            return True
        return self.is_approved


class Task(models.Model):
    """
    Task model for assigning work to employees.
    
    A task is created by a boss and assigned to an employee.
    The employee can update the status and submit the task.
    """
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('in_progress', 'In Progress'),
        ('completed', 'Completed'),
        ('submitted', 'Submitted'),
    ]
    
    PRIORITY_CHOICES = [
        ('low', 'Low'),
        ('medium', 'Medium'),
        ('high', 'High'),
        ('urgent', 'Urgent'),
    ]
    
    title = models.CharField(max_length=200, help_text='Task title')
    description = models.TextField(blank=True, help_text='Detailed task description')
    
    # Relationships
    created_by = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='created_tasks',
        limit_choices_to={'role': 'boss'},
        help_text='Boss who created the task'
    )
    assigned_to = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='assigned_tasks',
        limit_choices_to={'role': 'employee'},
        help_text='Employee assigned to this task'
    )
    
    # Status tracking
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending',
        help_text='Current task status'
    )
    
    priority = models.CharField(
        max_length=20,
        choices=PRIORITY_CHOICES,
        default='medium',
        help_text='Task priority level'
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    due_date = models.DateTimeField(null=True, blank=True, help_text='Task deadline')
    submitted_at = models.DateTimeField(null=True, blank=True, help_text='When employee submitted the task')
    
    # Submission details
    submission_notes = models.TextField(blank=True, help_text='Notes provided by employee on submission')
    
    class Meta:
        db_table = 'tasks'
        ordering = ['-created_at']
        verbose_name = 'Task'
        verbose_name_plural = 'Tasks'
        indexes = [
            models.Index(fields=['assigned_to', 'status']),
            models.Index(fields=['created_by', 'status']),
            models.Index(fields=['status']),
        ]
    
    def __str__(self) -> str:
        return f"{self.title} - {self.assigned_to.username} ({self.status})"
    
    def submit(self, notes: str = '') -> None:
        """
        Mark task as submitted by employee.
        
        Args:
            notes: Optional submission notes from employee
        """
        from django.utils import timezone
        self.status = 'submitted'
        self.submitted_at = timezone.now()
        if notes:
            self.submission_notes = notes
        self.save(update_fields=['status', 'submitted_at', 'submission_notes', 'updated_at'])
    
    def mark_completed(self) -> None:
        """Mark task as completed (by boss)."""
        self.status = 'completed'
        self.save(update_fields=['status', 'updated_at'])


class TaskFile(models.Model):
    """
    Model for storing files attached to tasks.
    
    Files can be uploaded by:
    - Boss when creating a task (task_files)
    - Employee when submitting a task (submission_files)
    """
    FILE_TYPE_CHOICES = [
        ('image', 'Image'),
        ('document', 'Document'),
        ('archive', 'Archive'),
        ('other', 'Other'),
    ]
    
    task = models.ForeignKey(
        Task,
        on_delete=models.CASCADE,
        related_name='files',
        help_text='Task this file belongs to'
    )
    
    file = models.FileField(
        upload_to=task_file_path,
        help_text='Uploaded file'
    )
    
    filename = models.CharField(
        max_length=255,
        help_text='Original filename'
    )
    
    file_type = models.CharField(
        max_length=20,
        choices=FILE_TYPE_CHOICES,
        default='other',
        help_text='Type of file'
    )
    
    file_size = models.PositiveIntegerField(
        help_text='File size in bytes',
        null=True,
        blank=True
    )
    
    # Who uploaded the file
    uploaded_by = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        help_text='User who uploaded this file'
    )
    
    # When was it uploaded
    uploaded_at = models.DateTimeField(auto_now_add=True)
    
    # Is this a submission file (from employee) or task file (from boss)
    is_submission_file = models.BooleanField(
        default=False,
        help_text='True if uploaded by employee during submission'
    )
    
    class Meta:
        db_table = 'task_files'
        ordering = ['-uploaded_at']
        verbose_name = 'Task File'
        verbose_name_plural = 'Task Files'
    
    def __str__(self) -> str:
        return f"{self.filename} ({self.task.title})"
    
    def save(self, *args, **kwargs):
        """Override save to set filename and file_type."""
        if self.file:
            self.filename = os.path.basename(self.file.name)
            self.file_size = self.file.size
            self.file_type = self._detect_file_type()
        super().save(*args, **kwargs)
    
    def _detect_file_type(self) -> str:
        """Detect file type based on extension."""
        if not self.filename:
            return 'other'
        
        ext = self.filename.lower().split('.')[-1] if '.' in self.filename else ''
        
        image_extensions = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg', 'ico']
        document_extensions = ['pdf', 'doc', 'docx', 'txt', 'rtf', 'odt', 'xls', 'xlsx', 'ppt', 'pptx', 'csv']
        archive_extensions = ['zip', 'rar', '7z', 'tar', 'gz', 'bz2']
        
        if ext in image_extensions:
            return 'image'
        elif ext in document_extensions:
            return 'document'
        elif ext in archive_extensions:
            return 'archive'
        else:
            return 'other'
    
    @property
    def file_extension(self) -> str:
        """Get file extension."""
        if '.' in self.filename:
            return self.filename.split('.')[-1].lower()
        return ''
    
    @property
    def file_size_formatted(self) -> str:
        """Get human-readable file size."""
        if not self.file_size:
            return '0 B'
        
        for unit in ['B', 'KB', 'MB', 'GB']:
            if self.file_size < 1024:
                return f"{self.file_size:.1f} {unit}"
            self.file_size /= 1024
        return f"{self.file_size:.1f} TB"
    

# ============================================================================
# Messaging Model
# ============================================================================

def message_file_path(instance, filename):
    """Generate unique file path for message attachments."""
    ext = filename.split('.')[-1]
    filename = f"{uuid.uuid4()}_{filename}"
    return os.path.join('messages', str(instance.conversation_id), filename)


class Message(models.Model):
    """
    Direct messaging model for 1-on-1 chat between users.
    
    Supports text messages and file attachments (photos, documents).
    Both bosses and employees can message each other.
    """
    MESSAGE_TYPE_CHOICES = [
        ('text', 'Text'),
        ('image', 'Image'),
        ('document', 'Document'),
        ('file', 'File'),
    ]
    
    sender = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='sent_messages',
        help_text='User who sent the message'
    )
    receiver = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='received_messages',
        help_text='User who receives the message'
    )
    
    content = models.TextField(blank=True, help_text='Text content of the message')
    
    # Optional file attachment
    file = models.FileField(
        upload_to=message_file_path,
        null=True,
        blank=True,
        help_text='Attached file (image, document, etc.)'
    )
    file_name = models.CharField(max_length=255, blank=True, help_text='Original filename')
    file_size = models.PositiveIntegerField(null=True, blank=True, help_text='File size in bytes')
    
    message_type = models.CharField(
        max_length=20,
        choices=MESSAGE_TYPE_CHOICES,
        default='text',
        help_text='Type of message content'
    )
    
    is_read = models.BooleanField(default=False, help_text='Whether the receiver has read the message')
    read_at = models.DateTimeField(null=True, blank=True, help_text='When the message was read')
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'messages'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['sender', 'receiver', '-created_at']),
            models.Index(fields=['receiver', 'is_read']),
            models.Index(fields=['created_at']),
        ]
    
    def __str__(self) -> str:
        preview = self.content[:50] if self.content else f'[{self.message_type}]'
        return f"{self.sender.username} → {self.receiver.username}: {preview}"
    
    def mark_as_read(self) -> None:
        """Mark message as read."""
        if not self.is_read:
            from django.utils import timezone
            self.is_read = True
            self.read_at = timezone.now()
            self.save(update_fields=['is_read', 'read_at', 'updated_at'])
    
    @property
    def conversation_id(self) -> str:
        """Generate a consistent conversation ID for this pair of users."""
        ids = sorted([self.sender_id, self.receiver_id])
        return f"{ids[0]}_{ids[1]}"
    
    def save(self, *args, **kwargs):
        """Override save to set file metadata."""
        if self.file:
            self.file_name = os.path.basename(self.file.name)
            self.file_size = self.file.size
            # Auto-detect message type from file
            if not self.message_type or self.message_type == 'text':
                self.message_type = self._detect_message_type()
        super().save(*args, **kwargs)
    
    def _detect_message_type(self) -> str:
        """Detect message type from file extension."""
        if not self.file_name:
            return 'text'
        
        ext = self.file_name.lower().split('.')[-1] if '.' in self.file_name else ''
        
        image_extensions = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg', 'ico']
        document_extensions = ['pdf', 'doc', 'docx', 'txt', 'rtf', 'odt', 'xls', 'xlsx', 'ppt', 'pptx', 'csv']
        
        if ext in image_extensions:
            return 'image'
        elif ext in document_extensions:
            return 'document'
        else:
            return 'file'