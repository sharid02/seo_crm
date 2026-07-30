"""
Serializers for User and Task models.
"""
from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Task, TaskFile, Message

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    """
    Serializer for User model.
    
    Includes role field for RBAC. Password is write-only.
    """
    role_display = serializers.CharField(source='get_role_display', read_only=True)
    avatar_url = serializers.SerializerMethodField(read_only=True)
    
    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name',
            'role', 'role_display', 'password', 'is_boss', 'is_employee',
            'is_approved', 'avatar', 'avatar_url'
        ]
        extra_kwargs = {
            'password': {'write_only': True},
            'is_boss': {'read_only': True},
            'is_employee': {'read_only': True},
            'is_approved': {'read_only': True},
            'avatar': {'write_only': True, 'required': False},
        }

    def get_avatar_url(self, obj: User) -> str:
        """Get the full URL for the avatar."""
        request = self.context.get('request')
        if obj.avatar and request:
            return request.build_absolute_uri(obj.avatar.url)
        return None

    def create(self, validated_data: dict) -> User:
        """Create user with hashed password."""
        user = User.objects.create_user(**validated_data)
        return user
    
    def validate_role(self, value: str) -> str:
        """Validate role — reject boss role from untrusted sources."""
        if value == 'boss':
            raise serializers.ValidationError(
                'Boss accounts cannot be created through public registration. '
                'Contact an existing administrator.'
            )
        return value


class CreateEmployeeSerializer(serializers.ModelSerializer):
    """
    Serializer for bosses to create employee accounts.
    
    Used by the boss-only employee creation endpoint.
    """
    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name',
            'password'
        ]
        extra_kwargs = {
            'password': {'write_only': True},
        }
    
    def create(self, validated_data: dict) -> User:
        """Create employee user with hashed password."""
        validated_data['role'] = 'employee'
        user = User.objects.create_user(**validated_data)
        return user


class UserListSerializer(serializers.ModelSerializer):
    """
    Lightweight serializer for listing users.
    
    Used in dropdowns and lists where full details aren't needed.
    """
    full_name = serializers.SerializerMethodField()
    avatar_url = serializers.SerializerMethodField(read_only=True)
    
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'full_name', 'role', 'avatar_url']
    
    def get_full_name(self, obj: User) -> str:
        """Return user's full name."""
        return f"{obj.first_name} {obj.last_name}".strip() or obj.username
    
    def get_avatar_url(self, obj: User) -> str:
        """Get the full URL for the avatar."""
        request = self.context.get('request')
        if obj.avatar and request:
            return request.build_absolute_uri(obj.avatar.url)
        return None


class TaskFileSerializer(serializers.ModelSerializer):
    """
    Serializer for TaskFile model.
    
    Handles file upload metadata and URLs.
    """
    file_url = serializers.SerializerMethodField()
    uploader_name = serializers.CharField(source='uploaded_by.username', read_only=True)
    file_size_formatted = serializers.CharField(read_only=True)
    
    class Meta:
        model = TaskFile
        fields = [
            'id', 'file', 'file_url', 'filename', 'file_type',
            'file_size', 'file_size_formatted', 'file_extension',
            'uploaded_by', 'uploader_name', 'uploaded_at',
            'is_submission_file'
        ]
        read_only_fields = ['file_size', 'file_type', 'uploaded_at', 'uploaded_by']
    
    def get_file_url(self, obj: TaskFile) -> str:
        """Get the full URL for the file."""
        request = self.context.get('request')
        if obj.file and request:
            return request.build_absolute_uri(obj.file.url)
        return obj.file.url if obj.file else None


class TaskSerializer(serializers.ModelSerializer):
    """
    Full serializer for Task model.
    
    Includes nested user details and files for read operations.
    """
    created_by = UserListSerializer(read_only=True)
    assigned_to = UserListSerializer(read_only=True)
    assigned_to_id = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.filter(role='employee'),
        source='assigned_to',
        write_only=True
    )
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    priority_display = serializers.CharField(source='get_priority_display', read_only=True)
    is_overdue = serializers.SerializerMethodField()
    files = TaskFileSerializer(many=True, read_only=True)
    task_files = serializers.SerializerMethodField()
    submission_files = serializers.SerializerMethodField()
    
    class Meta:
        model = Task
        fields = [
            'id', 'title', 'description', 'created_by', 'assigned_to',
            'assigned_to_id', 'status', 'status_display', 'priority', 'priority_display',
            'is_overdue', 'created_at', 'updated_at', 'due_date', 'submitted_at',
            'submission_notes', 'files', 'task_files', 'submission_files'
        ]
        read_only_fields = ['created_by', 'submitted_at']
    
    def get_is_overdue(self, obj: Task) -> bool:
        """Check if task is past due date."""
        from django.utils import timezone
        if obj.due_date and obj.status not in ['completed', 'submitted']:
            return timezone.now() > obj.due_date
        return False
    
    def get_task_files(self, obj: Task) -> list:
        """Get files uploaded by boss (not submission files)."""
        files = obj.files.filter(is_submission_file=False)
        return TaskFileSerializer(files, many=True, context=self.context).data
    
    def get_submission_files(self, obj: Task) -> list:
        """Get files uploaded by employee during submission."""
        files = obj.files.filter(is_submission_file=True)
        return TaskFileSerializer(files, many=True, context=self.context).data
    
    def validate(self, data: dict) -> dict:
        """Validate task data."""
        # Ensure due_date is in the future when creating
        if self.instance is None and 'due_date' in data and data['due_date']:
            from django.utils import timezone
            if data['due_date'] < timezone.now():
                raise serializers.ValidationError(
                    {'due_date': 'Due date must be in the future.'}
                )
        return data


class TaskCreateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating tasks.
    
    Simplified for boss task creation with optional file uploads.
    """
    assigned_to = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.filter(role='employee')
    )
    files = serializers.ListField(
        child=serializers.FileField(max_length=10000000),
        write_only=True,
        required=False,
        allow_empty=True
    )
    
    class Meta:
        model = Task
        fields = ['id', 'title', 'description', 'assigned_to', 'due_date', 'priority', 'files']
    
    def validate_assigned_to(self, value: User) -> User:
        """Ensure task is assigned to an employee."""
        if value.role != 'employee':
            raise serializers.ValidationError('Tasks can only be assigned to employees.')
        return value
    
    def validate_files(self, value: list) -> list:
        """Validate uploaded files."""
        if not value:
            return value
        
        # Max 5 files per upload
        if len(value) > 5:
            raise serializers.ValidationError('Maximum 5 files allowed per upload.')
        
        # Max 10MB per file
        for file in value:
            if file.size > 10 * 1024 * 1024:  # 10 MB
                raise serializers.ValidationError(f'File {file.name} exceeds 10MB limit.')
        
        return value
    
    def create(self, validated_data: dict) -> Task:
        """Create task and handle file uploads."""
        files = validated_data.pop('files', [])
        task = Task.objects.create(**validated_data)
        
        # Create TaskFile objects for each uploaded file
        request = self.context.get('request')
        for file in files:
            TaskFile.objects.create(
                task=task,
                file=file,
                uploaded_by=request.user if request else task.created_by,
                is_submission_file=False
            )
        
        return task


class TaskUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for employees to update task status.
    
    Only allows updating status and submission_notes.
    """
    class Meta:
        model = Task
        fields = ['id', 'status', 'submission_notes']
    
    def validate_status(self, value: str) -> str:
        """Validate status transitions."""
        valid_transitions = {
            'pending': ['in_progress'],
            'in_progress': ['submitted'],
            'submitted': [],  # Only boss can change from submitted
            'completed': [],  # Terminal state
        }
        
        if self.instance:
            current_status = self.instance.status
            if value not in valid_transitions.get(current_status, []):
                raise serializers.ValidationError(
                    f"Cannot transition from '{current_status}' to '{value}'."
                )
        return value


class TaskDetailUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for bosses to update task details.
    
    Allows updating title, description, assigned_to, due_date, priority, and status.
    """
    assigned_to = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.filter(role='employee'),
        required=False
    )
    
    class Meta:
        model = Task
        fields = ['id', 'title', 'description', 'assigned_to', 'due_date', 'priority', 'status']
    
    def validate_assigned_to(self, value: User) -> User:
        """Ensure task is assigned to an employee."""
        if value and value.role != 'employee':
            raise serializers.ValidationError('Tasks can only be assigned to employees.')
        return value


class TaskSubmitSerializer(serializers.Serializer):
    """
    Serializer for task submission with files.
    
    Handles status change to submitted with optional file uploads.
    """
    submission_notes = serializers.CharField(required=False, allow_blank=True)
    files = serializers.ListField(
        child=serializers.FileField(max_length=10000000),
        required=False,
        allow_empty=True
    )
    
    def validate_files(self, value: list) -> list:
        """Validate uploaded files."""
        if not value:
            return value
        
        # Max 5 files per upload
        if len(value) > 5:
            raise serializers.ValidationError('Maximum 5 files allowed per upload.')
        
        # Max 10MB per file
        for file in value:
            if file.size > 10 * 1024 * 1024:  # 10 MB
                raise serializers.ValidationError(f'File {file.name} exceeds 10MB limit.')
        
        return value


class TaskStatusSerializer(serializers.ModelSerializer):
    """
    Minimal serializer for task status updates.
    
    Used for quick status changes.
    """
    class Meta:
        model = Task
        fields = ['id', 'status', 'submission_notes']


# ============================================================================
# Password Reset Serializers
# ============================================================================

class PasswordResetRequestSerializer(serializers.Serializer):
    """
    Serializer for password reset request.
    
    Validates email address.
    """
    email = serializers.EmailField(required=True)


class PasswordResetConfirmSerializer(serializers.Serializer):
    """
    Serializer for password reset confirmation.
    
    Validates token and new password.
    """
    email = serializers.EmailField(required=True)
    token = serializers.CharField(required=True)
    new_password = serializers.CharField(required=True, write_only=True)
    
    def validate_new_password(self, value: str) -> str:
        """Validate password strength."""
        from django.contrib.auth.password_validation import validate_password
        from django.core.exceptions import ValidationError as DjangoValidationError
        
        try:
            validate_password(value)
        except DjangoValidationError as e:
            raise serializers.ValidationError(list(e.messages))
        
        return value



# ============================================================================
# Messaging Serializers
# ============================================================================

class MessageSerializer(serializers.ModelSerializer):
    """
    Serializer for Message model.
    
    Handles text messages and file attachments.
    Includes sender/receiver details for display.
    """
    sender = UserListSerializer(read_only=True)
    receiver = UserListSerializer(read_only=True)
    receiver_id = serializers.IntegerField(write_only=True)
    file_url = serializers.SerializerMethodField(read_only=True)
    
    class Meta:
        model = Message
        fields = [
            'id', 'sender', 'receiver', 'receiver_id',
            'content', 'file', 'file_url', 'file_name', 'file_size',
            'message_type', 'is_read', 'read_at', 'created_at'
        ]
        read_only_fields = ['is_read', 'read_at', 'created_at', 'file_name', 'file_size']
    
    def get_file_url(self, obj: Message) -> str | None:
        """Get the full URL for the attached file."""
        request = self.context.get('request')
        if obj.file and request:
            return request.build_absolute_uri(obj.file.url)
        return obj.file.url if obj.file else None
    
    def validate(self, data: dict) -> dict:
        """Validate message data."""
        # Ensure content or file is present
        has_content = bool(data.get('content') and str(data.get('content')).strip())
        has_file = bool(data.get('file'))
        
        if not has_content and not has_file:
            raise serializers.ValidationError(
                'Message must have either text content or a file attachment.'
            )
        
        # Validate file size (max 10MB)
        if has_file and data['file'].size > 10 * 1024 * 1024:
            raise serializers.ValidationError(
                {'file': 'File size must not exceed 10MB.'}
            )
        
        return data
    
    def create(self, validated_data: dict) -> Message:
        """Create message with sender from request context."""
        receiver_id = validated_data.pop('receiver_id', None)
        request = self.context.get('request')
        sender = request.user if request else None
        
        if not sender:
            raise serializers.ValidationError('Sender is required.')
        if not receiver_id:
            raise serializers.ValidationError('Receiver is required.')
        
        try:
            receiver = User.objects.get(id=receiver_id)
        except User.DoesNotExist:
            raise serializers.ValidationError('Receiver not found.')
        
        message = Message.objects.create(
            sender=sender,
            receiver=receiver,
            **validated_data
        )
        return message


class ConversationSerializer(serializers.Serializer):
    """
    Serializer for conversation list.
    
    Returns the other user in the conversation + last message preview.
    """
    user = UserListSerializer()
    unread_count = serializers.IntegerField()
    last_message = serializers.CharField()
    last_message_time = serializers.DateTimeField()
