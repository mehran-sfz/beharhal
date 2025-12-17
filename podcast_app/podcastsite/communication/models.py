# communication/models.py
from django.db import models

class Feedback(models.Model):
    full_name = models.CharField(max_length=100)
    email = models.EmailField(blank=True, null=True)
    message = models.TextField()
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Feedback: {self.full_name}"


class CollaborationRequest(models.Model):
    full_name = models.CharField(max_length=100)
    email = models.EmailField()
    phone_number = models.CharField(max_length=20, blank=True, null=True)
    skill_set = models.CharField(max_length=200, help_text="e.g. Editor, Designer")
    portfolio_link = models.URLField(blank=True, null=True)
    message = models.TextField()
    
    is_reviewed = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Collab: {self.full_name} - {self.skill_set}"