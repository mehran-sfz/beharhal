# podcast/serializers.py
from rest_framework import serializers
from .models import Episode
from core.serializers import PersonSerializer  # Importing from core app

class EpisodeSerializer(serializers.ModelSerializer):
    # Nested serializer to show full details of people involved instead of just IDs
    people = PersonSerializer(many=True, read_only=True)

    class Meta:
        model = Episode
        fields = [
            'id', 
            'title', 
            'guid',
            'description', 
            'audio_url', 
            'cover_image_url', 
            'published_date', 
            'duration', 
            'season_number',
            'episode_number',
            'people'
        ]