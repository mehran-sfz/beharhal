from django.db import models


class MediaAsset(models.Model):
    name = models.CharField(max_length=255, primary_key=True)
    content_type = models.CharField(max_length=32)
    data = models.BinaryField(editable=False)
    created_at = models.DateTimeField(auto_now_add=True)
