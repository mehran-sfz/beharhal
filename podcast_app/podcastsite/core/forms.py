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
        
        
class SiteImageInput(forms.ClearableFileInput):
    template_name = 'custom_admin/settings/widgets/site_image.html'


class SiteImagesForm(forms.ModelForm):
    def clean(self):
        from media_assets.storage import MAX_BYTES, MediaUploadError, inspect_image
        cleaned = super().clean()
        for name, file in self.files.items():
            field = self.fields.get(name)
            if not isinstance(field, forms.ImageField) or name in self.errors:
                continue
            if file.size > MAX_BYTES:
                self.add_error(name, 'حجم تصویر نباید بیشتر از ۸ مگابایت باشد.')
                continue
            try:
                inspect_image(file)
            except MediaUploadError as exc:
                self.add_error(name, exc)
        return cleaned

    class Meta:
        model = SiteImages
        fields = '__all__'
        widgets = {
            field.name: SiteImageInput
            for field in SiteImages._meta.fields
            if field.get_internal_type() == 'ImageField'
        }
