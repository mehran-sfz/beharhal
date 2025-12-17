# communication/forms.py
from django import forms
from .models import Guest

class GuestForm(forms.ModelForm):
    class Meta:
        model = Guest
        fields = ['full_name', 'image', 'bio', 'episodes', 'instagram', 'linkedin']
        widgets = {
            'bio': forms.Textarea(attrs={'rows': 4, 'class': 'form-input'}),
            'full_name': forms.TextInput(attrs={'class': 'form-input'}),
        }