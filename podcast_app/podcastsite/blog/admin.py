from django.contrib import admin
from django.utils.html import format_html
from .models import BlogPost

@admin.register(BlogPost)
class BlogPostAdmin(admin.ModelAdmin):
    list_display = ('title', 'author', 'published_at', 'is_published', 'cover_preview')
    list_filter = ('is_published', 'published_at', 'author')
    search_fields = ('title', 'content')
    
    # Automatically generates the slug from the title while you type
    prepopulated_fields = {'slug': ('title',)}
    
    # Allows toggling visibility directly from the list view
    list_editable = ('is_published',)
    
    # Enables a search box to find the Author instead of a long dropdown list
    # (This works because we added search_fields to the PersonAdmin in core)
    autocomplete_fields = ['author']
    
    readonly_fields = ('cover_preview', 'published_at', 'updated_at')

    fieldsets = (
        ('Article Details', {
            'fields': ('title', 'slug', 'author', 'content')
        }),
        ('Media', {
            'fields': ('cover_image', 'cover_preview')
        }),
        ('Publishing Info', {
            'fields': ('is_published', 'published_at', 'updated_at'),
            'classes': ('collapse',),
        }),
    )

    def cover_preview(self, obj):
        if obj.cover_image:
            return format_html('<img src="{}" style="width: 80px; height: auto; border-radius: 5px;" />', obj.cover_image.url)
        return "-"
    cover_preview.short_description = "Cover"