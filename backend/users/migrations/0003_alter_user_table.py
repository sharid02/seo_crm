# Generated to fix db_table name

from django.db import migrations


class Migration(migrations.Migration):

    dependencies = [
        ('users', '0002_add_role_and_task_model'),
    ]

    operations = [
        migrations.AlterModelTable(
            name='user',
            table='users',
        ),
    ]
