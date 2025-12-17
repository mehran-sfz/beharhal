# blog/forms.py
from django import forms
from .models import BlogPost

class BlogPostForm(forms.ModelForm):
    class Meta:
        model = BlogPost
        fields = ['title', 'slug', 'content', 'cover_image', 'is_published', 'author']
        
        widgets = {
            'title': forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Enter post title'}),
            'slug': forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'url-slug-example'}),
            # We will attach EasyMDE to this textarea via JS
            'content': forms.Textarea(attrs={'class': 'form-control markdown-editor', 'rows': 15}),
            'is_published': forms.CheckboxInput(attrs={'class': 'form-checkbox'}),
            'author': forms.Select(attrs={'class': 'form-control'}),
        }