# core/forms.py
from django import forms
from .models import PodcastInfo, DonationLink, Person, SiteImages

class PodcastInfoForm(forms.ModelForm):
    class Meta:
        model = PodcastInfo
        fields = '__all__'
        widgets = {
            'title': forms.TextInput(attrs={'class': 'form-control'}),
            'description': forms.Textarea(attrs={'class': 'form-control', 'rows': 4}),
            'how_its_started': forms.Textarea(attrs={'class': 'form-control', 'rows': 4}),
            'stablishment_date': forms.DateInput(attrs={'class': 'form-control', 'type': 'date'}),
            'instagram_link': forms.URLInput(attrs={'class': 'form-control', 'placeholder': 'https://instagram.com/...'}),
            'telegram_link': forms.URLInput(attrs={'class': 'form-control'}),
            'castbox_link': forms.URLInput(attrs={'class': 'form-control'}),
            'spotify_link': forms.URLInput(attrs={'class': 'form-control'}),
            'x_link': forms.URLInput(attrs={'class': 'form-control'}),
            'apple_podcasts_link': forms.URLInput(attrs={'class': 'form-control'}),
            'youtube_link': forms.URLInput(attrs={'class': 'form-control'}),
        }


class DonationLinkForm(forms.ModelForm):
    class Meta:
        model = DonationLink
        fields = ['platform_name', 'url', 'icon', 'is_active']
        widgets = {
            'platform_name': forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Example: Hamibash'}),
            'url': forms.URLInput(attrs={'class': 'form-control'}),
            'is_active': forms.CheckboxInput(attrs={'class': 'form-checkbox'}),
        }
        

class PersonForm(forms.ModelForm):
    class Meta:
        model = Person
        fields = '__all__'
        widgets = {
            'full_name': forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'نام کامل'}),
            'role': forms.Select(attrs={'class': 'form-control'}),
            'bio': forms.Textarea(attrs={'class': 'form-control', 'rows': 4, 'placeholder': 'بیوگرافی کوتاه...'}),
            
            # Socials
            'instagram_url': forms.URLInput(attrs={'class': 'form-control', 'placeholder': 'Instagram URL'}),
            'twitter_url': forms.URLInput(attrs={'class': 'form-control', 'placeholder': 'Twitter URL'}),
            'linkedin_url': forms.URLInput(attrs={'class': 'form-control', 'placeholder': 'LinkedIn URL'}),
            'website_url': forms.URLInput(attrs={'class': 'form-control', 'placeholder': 'Website URL'}),
        }
        
        
class SiteImagesForm(forms.ModelForm):
    class Meta:
        model = SiteImages
        fields = '__all__'