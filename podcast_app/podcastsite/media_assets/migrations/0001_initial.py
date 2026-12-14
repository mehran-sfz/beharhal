from django.db import migrations, models


class Migration(migrations.Migration):
    initial = True
    dependencies = []
    operations = [migrations.CreateModel(name='MediaAsset', fields=[
        ('name', models.CharField(max_length=255, primary_key=True, serialize=False)),
        ('content_type', models.CharField(max_length=32)),
        ('data', models.BinaryField(editable=False)),
        ('created_at', models.DateTimeField(auto_now_add=True)),
    ])]
