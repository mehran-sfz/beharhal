# blog/models.py
from django.db import models
from core.tools import generate_sha256_name

class BlogPost(models.Model):
    title = models.CharField(max_length=255)
    slug = models.SlugField(unique=True)
    content = models.TextField()
    duration = models.PositiveBigIntegerField(help_text="Estimated reading time in Minutes", default=10)
    cover_image = models.ImageField(upload_to=generate_sha256_name, blank=True, null=True)
    is_published = models.BooleanField(default=True)
    
    # Optional: If you want to link an author from your People list
    author = models.ForeignKey('core.Person', on_delete=models.SET_NULL, null=True, blank=True)
    
    published_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title