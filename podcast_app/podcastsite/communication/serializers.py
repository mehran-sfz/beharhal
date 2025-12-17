# communication/serializers.py
from rest_framework import serializers
from .models import Feedback, CollaborationRequest, Guest

class FeedbackSerializer(serializers.ModelSerializer):
    class Meta:
        model = Feedback
        fields = ['full_name', 'email', 'message']

class CollaborationRequestSerializer(serializers.ModelSerializer):
    class Meta:
        model = CollaborationRequest
        fields = [
            'full_name', 'email', 'phone_number', 
            'skill_set', 'portfolio_link', 'message'
        ]
        
class GuestSerializer(serializers.ModelSerializer):
    related_episodes = serializers.SerializerMethodField()

    class Meta:
        model = Guest
        fields = ['id', 'full_name', 'image', 'bio', 'related_episodes', 'instagram', 'linkedin']

    def get_related_episodes(self, obj):
        return [
            {"id": ep.id, "title": ep.title, "episode_number": ep.episode_number, "season_number": ep.season_number} 
            for ep in obj.episodes.all()
        ]