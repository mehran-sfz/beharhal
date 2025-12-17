# communication/serializers.py
from rest_framework import serializers
from .models import Feedback, CollaborationRequest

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