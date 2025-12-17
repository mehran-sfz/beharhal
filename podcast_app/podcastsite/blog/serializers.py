# blog/serializers.py
from rest_framework import serializers
from .models import BlogPost
from core.serializers import PersonSerializer


class BlogPostSerializer(serializers.ModelSerializer):
    author = PersonSerializer(read_only=True)

    class Meta:
        model = BlogPost
        fields = [
            'id', 
            'title', 
            'slug', 
            'content', 
            'cover_image', 
            'author', 
            'duration',
            'published_at',
        ]