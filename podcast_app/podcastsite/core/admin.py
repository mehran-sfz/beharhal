from django.contrib import admin
from django.utils.html import format_html
from .models import PodcastInfo, DonationLink, Person, SiteImages

@admin.register(PodcastInfo)
class PodcastInfoAdmin(admin.ModelAdmin):
    """
    Admin View for Podcast General Info.
    Includes logic to act as a Singleton (only one instance allowed).
    """
    list_display = ('title', 'cover_preview', 'short_description')
    readonly_fields = ('cover_preview',)

    fieldsets = (
        ('General Settings', {
            'fields': ('title', 'description', 'how_its_started', 'stablishment_date', 'main_cover', 'cover_preview')
        }),
        ('Social Media Links', {
            'fields': ('instagram_link', 'telegram_link', 'castbox_link', 'spotify_link'),
            'classes': ('collapse',), # Makes this section collapsible
        }),
    )

    def cover_preview(self, obj):
        if obj.main_cover:
            return format_html('<img src="{}" style="max-height: 100px; border-radius: 5px;" />', obj.main_cover.url)
        return "No Cover"
    cover_preview.short_description = "Cover Preview"

    def short_description(self, obj):
        return obj.description[:50] + '...' if len(obj.description) > 50 else obj.description
    short_description.short_description = "Description"

    # --- Singleton Logic ---
    def has_add_permission(self, request):
        # If an instance already exists, return False to hide the "Add" button
        if self.model.objects.exists():
            return False
        return super().has_add_permission(request)


@admin.register(DonationLink)
class DonationLinkAdmin(admin.ModelAdmin):
    list_display = ('platform_name', 'url', 'icon_preview', 'is_active')
    list_editable = ('is_active',) # Allows toggling active status directly from the list
    search_fields = ('platform_name',)
    list_filter = ('is_active',)
    readonly_fields = ('icon_preview',)

    def icon_preview(self, obj):
        if obj.icon:
            return format_html('<img src="{}" style="width: 30px; height: 30px; object-fit: contain;" />', obj.icon.url)
        return "-"
    icon_preview.short_description = "Icon"


@admin.register(Person)
class PersonAdmin(admin.ModelAdmin):
    list_display = ('full_name', 'role', 'avatar_preview', 'has_bio')
    list_filter = ('role',)
    search_fields = ('full_name', 'bio')
    readonly_fields = ('avatar_preview',)
    
    fieldsets = (
        ('Identity', {
            'fields': (('full_name', 'role'), 'avatar', 'avatar_preview', 'bio')
        }),
        ('Social Media', {
            'fields': ('instagram_url', 'twitter_url', 'linkedin_url', 'website_url'),
            'classes': ('collapse',),
        }),
    )

    def avatar_preview(self, obj):
        if obj.avatar:
            return format_html('<img src="{}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 50%;" />', obj.avatar.url)
        return "-"
    avatar_preview.short_description = "Avatar"

    def has_bio(self, obj):
        return bool(obj.bio)
    has_bio.boolean = True # Shows a checkmark icon instead of True/False text
    has_bio.short_description = "Bio Info?"
    
    
@admin.register(SiteImages)
class SiteImagesAdmin(admin.ModelAdmin):
    """
    Admin View for Site Images like Logo and Favicon.
    Acts as a Singleton (only one instance allowed).
    """
    list_display = ('logo_preview', 'favicon_preview')
    readonly_fields = ('logo_preview', 'favicon_preview')

    fieldsets = (
        ('Site Identity Images', {
            'fields': ('logo', 'logo_preview', 'favicon', 'favicon_preview')
        }),
    )

    def logo_preview(self, obj):
        if obj.logo:
            return format_html('<img src="{}" style="max-height: 100px; border-radius: 5px;" />', obj.logo.url)
        return "No Logo"
    logo_preview.short_description = "Logo Preview"

    def favicon_preview(self, obj):
        if obj.favicon:
            return format_html('<img src="{}" style="width: 32px; height: 32px; border-radius: 5px;" />', obj.favicon.url)
        return "No Favicon"
    favicon_preview.short_description = "Favicon Preview"

    # --- Singleton Logic ---
    def has_add_permission(self, request):
        # If an instance already exists, return False to hide the "Add" button
        if self.model.objects.exists():
            return False
        return super().has_add_permission(request)