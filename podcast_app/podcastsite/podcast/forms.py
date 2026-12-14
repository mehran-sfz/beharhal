# podcast/forms.py
from django import forms
from .models import Episode
from .rss_fetch import FeedFetchError, parse_public_https_url

class EpisodeForm(forms.ModelForm):
    class Meta:
        model = Episode
        fields = ['title', 'description', 'audio_url', 'cover_image_url', 'published_date', 'duration', 'people']
        
        # Adding CSS classes for styling
        widgets = {
            'title': forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Episode Title'}),
            'description': forms.Textarea(attrs={'class': 'form-control', 'rows': 4}),
            'audio_url': forms.URLInput(attrs={'class': 'form-control', 'placeholder': 'https://...'}),
            'cover_image_url': forms.URLInput(attrs={'class': 'form-control'}),
            'published_date': forms.DateTimeInput(attrs={'class': 'form-control', 'type': 'datetime-local'}),
            'duration': forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'MM:SS'}),
            'people': forms.SelectMultiple(attrs={'class': 'form-control'}),
        }

class RSSSettingsForm(forms.Form):
    url = forms.URLField(
        label='لینک فید RSS پادکست', max_length=1000, assume_scheme='https',
        widget=forms.URLInput(attrs={'class': 'form-control', 'dir': 'ltr', 'placeholder': 'https://…/rss'}),
    )

    def clean_url(self):
        url = self.cleaned_data['url']
        try:
            parse_public_https_url(url)
        except FeedFetchError as exc:
            raise forms.ValidationError(str(exc)) from exc
        return url
