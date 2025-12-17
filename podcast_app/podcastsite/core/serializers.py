# core/serializers.py
from rest_framework import serializers
from .models import Person, DonationLink, PodcastInfo, SiteImages

class PersonSerializer(serializers.ModelSerializer):
    # Serializer for Hosts, Guests, and Team members
    class Meta:
        model = Person
        fields = '__all__'

class DonationLinkSerializer(serializers.ModelSerializer):
    # Serializer for Donation options
    class Meta:
        model = DonationLink
        fields = ['id', 'platform_name', 'url', 'icon']

class PodcastInfoSerializer(serializers.ModelSerializer):
    # Serializer for general site/podcast settings
    class Meta:
        model = PodcastInfo
        fields = '__all__'
        
        
class SiteImagesSerializer(serializers.ModelSerializer):
    class Meta:
        model = SiteImages
        fields = '__all__'

    def __init__(self, *args, **kwargs):
        # Extract 'fields' from kwargs (passed from the View)
        fields = kwargs.pop('fields', None)
        
        # Init the standard serializer
        super().__init__(*args, **kwargs)

        if fields:
            # If fields were provided, drop everything else
            allowed = set(fields)
            existing = set(self.fields.keys())
            
            # Loop through existing fields and delete ones not in 'allowed'
            for field_name in existing - allowed:
                self.fields.pop(field_name)