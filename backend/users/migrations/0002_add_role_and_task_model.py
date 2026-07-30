# Generated manually for role field and Task model

from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    dependencies = [
        ('users', '0001_initial'),
    ]

    operations = [
        # Add role field to User model
        migrations.AddField(
            model_name='user',
            name='role',
            field=models.CharField(
                choices=[('boss', 'Boss'), ('employee', 'Employee')],
                default='employee',
                help_text='User role determining permissions in the system',
                max_length=20
            ),
        ),
        # Create Task model
        migrations.CreateModel(
            name='Task',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('title', models.CharField(help_text='Task title', max_length=200)),
                ('description', models.TextField(blank=True, help_text='Detailed task description')),
                ('status', models.CharField(
                    choices=[
                        ('pending', 'Pending'),
                        ('in_progress', 'In Progress'),
                        ('completed', 'Completed'),
                        ('submitted', 'Submitted')
                    ],
                    default='pending',
                    help_text='Current task status',
                    max_length=20
                )),
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('updated_at', models.DateTimeField(auto_now=True)),
                ('due_date', models.DateTimeField(blank=True, help_text='Task deadline', null=True)),
                ('submitted_at', models.DateTimeField(blank=True, help_text='When employee submitted the task', null=True)),
                ('submission_notes', models.TextField(blank=True, help_text='Notes provided by employee on submission')),
                ('assigned_to', models.ForeignKey(
                    help_text='Employee assigned to this task',
                    limit_choices_to={'role': 'employee'},
                    on_delete=django.db.models.deletion.CASCADE,
                    related_name='assigned_tasks',
                    to=settings.AUTH_USER_MODEL
                )),
                ('created_by', models.ForeignKey(
                    help_text='Boss who created the task',
                    limit_choices_to={'role': 'boss'},
                    on_delete=django.db.models.deletion.CASCADE,
                    related_name='created_tasks',
                    to=settings.AUTH_USER_MODEL
                )),
            ],
            options={
                'verbose_name': 'Task',
                'verbose_name_plural': 'Tasks',
                'db_table': 'tasks',
                'ordering': ['-created_at'],
            },
        ),
        # Add indexes for Task model
        migrations.AddIndex(
            model_name='task',
            index=models.Index(fields=['assigned_to', 'status'], name='tasks_assig_4f8a7f_idx'),
        ),
        migrations.AddIndex(
            model_name='task',
            index=models.Index(fields=['created_by', 'status'], name='tasks_creat_3a3f5b_idx'),
        ),
        migrations.AddIndex(
            model_name='task',
            index=models.Index(fields=['status'], name='tasks_status_3d0e47_idx'),
        ),
    ]
